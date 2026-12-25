import { getDb, generateId, runTransaction } from '../config/sqlite.js';

const quoteCol = (col) => `"${String(col).replace(/"/g, '')}"`;

const normalizeIdValue = (val) => {
  if (val === null || val === undefined) return val;
  if (typeof val === 'object' && val._id !== undefined) return String(val._id);
  if (typeof val === 'object' && val.id !== undefined) return String(val.id);
  return String(val);
};

const toSqliteValue = (val, fieldDef = {}) => {
  if (val === undefined) return undefined;
  if (val === null) return null;

  const type = fieldDef.type || 'string';
  if (type === 'boolean') {
    return val ? 1 : 0;
  }
  if (type === 'date') {
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val.toISOString();
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toISOString();
  }
  if (type === 'json') {
    return typeof val === 'string' ? val : JSON.stringify(val);
  }
  if (type === 'number') {
    const n = Number(val);
    return Number.isNaN(n) ? 0 : n;
  }
  // string / id
  let s = String(val);
  if (fieldDef.trim) s = s.trim();
  if (fieldDef.lowercase) s = s.toLowerCase();
  if (fieldDef.uppercase) s = s.toUpperCase();
  return s;
};

const fromSqliteValue = (val, fieldDef = {}) => {
  if (val === null || val === undefined) return val;
  const type = fieldDef.type || 'string';
  if (type === 'boolean') {
    return Boolean(val);
  }
  if (type === 'date') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? val : d;
  }
  if (type === 'json') {
    if (typeof val === 'string') {
      try {
        return JSON.parse(val);
      } catch {
        return val;
      }
    }
    return val;
  }
  if (type === 'number') {
    return Number(val);
  }
  return val;
};

const serializeFilterValue = (val, fieldDef = {}) => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (val instanceof Date) return val.toISOString();
  if (fieldDef.type === 'boolean') return val ? 1 : 0;
  if (fieldDef.type === 'date') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val) : d.toISOString();
  }
  return val;
};

class Query {
  constructor(model, mode, filter = {}) {
    this._model = model;
    this._mode = mode; // 'many' | 'one'
    this._filter = filter;
    this._sort = null;
    this._skip = null;
    this._limit = null;
    this._select = null;
    this._lean = false;
  }

  sort(sortSpec) {
    this._sort = sortSpec;
    return this;
  }

  skip(n) {
    this._skip = Number(n) || 0;
    return this;
  }

  limit(n) {
    this._limit = Number(n);
    return this;
  }

  select(selectSpec) {
    this._select = selectSpec;
    return this;
  }

  lean() {
    this._lean = true;
    return this;
  }

  exec() {
    return Promise.resolve(this._model._executeQuery(this));
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }

  catch(reject) {
    return this.exec().catch(reject);
  }
}

export class BaseModel {
  constructor(config) {
    this.tableName = config.tableName;
    this.fields = config.fields || {};
    this.timestamps = config.timestamps !== false;
    this.preSave = config.preSave || null;
    this.preUpdate = config.preUpdate || null;
    this.methods = config.methods || {};
    this.statics = config.statics || {};
    this.afterHydrate = config.afterHydrate || null;

    this.hiddenFields = new Set();
    for (const [key, def] of Object.entries(this.fields)) {
      if (def.hidden) this.hiddenFields.add(key);
    }

    // Bind static methods onto this model instance
    for (const [name, fn] of Object.entries(this.statics)) {
      this[name] = fn.bind(this);
    }
  }

  _mapColumn(key) {
    if (key === '_id') return 'id';
    return key;
  }

  _getFieldDef(col) {
    return this.fields[col] || {};
  }

  _buildWhereClause(filter = {}, params = []) {
    if (!filter || typeof filter !== 'object' || Object.keys(filter).length === 0) {
      return '1=1';
    }

    const parts = [];

    for (const [rawKey, rawVal] of Object.entries(filter)) {
      if (rawKey === '$or' && Array.isArray(rawVal)) {
        if (rawVal.length === 0) continue;
        const orParts = rawVal.map((sub) => `(${this._buildWhereClause(sub, params)})`);
        parts.push(`(${orParts.join(' OR ')})`);
        continue;
      }

      if (rawKey === '$and' && Array.isArray(rawVal)) {
        if (rawVal.length === 0) continue;
        const andParts = rawVal.map((sub) => `(${this._buildWhereClause(sub, params)})`);
        parts.push(`(${andParts.join(' AND ')})`);
        continue;
      }

      const col = this._mapColumn(rawKey);
      const qCol = quoteCol(col);
      const fieldDef = this._getFieldDef(col);

      if (rawVal === undefined) continue;

      if (rawVal === null) {
        parts.push(`${qCol} IS NULL`);
        continue;
      }

      if (rawVal instanceof RegExp) {
        parts.push(`${qCol} REGEXP ?`);
        params.push(rawVal.source);
        continue;
      }

      if (typeof rawVal === 'object' && !(rawVal instanceof Date) && !Array.isArray(rawVal)) {
        const ops = Object.keys(rawVal);
        const isOperatorObj = ops.some((k) => k.startsWith('$'));

        if (isOperatorObj) {
          if ('$exists' in rawVal) {
            parts.push(rawVal.$exists ? `${qCol} IS NOT NULL` : `${qCol} IS NULL`);
          }
          if ('$ne' in rawVal) {
            if (rawVal.$ne === null) {
              parts.push(`${qCol} IS NOT NULL`);
            } else {
              parts.push(`(${qCol} IS NULL OR ${qCol} != ?)`);
              params.push(serializeFilterValue(rawVal.$ne, fieldDef));
            }
          }
          if ('$in' in rawVal) {
            const arr = Array.isArray(rawVal.$in) ? rawVal.$in : [];
            if (arr.length === 0) {
              parts.push('0=1');
            } else {
              const placeholders = arr.map(() => '?').join(', ');
              parts.push(`${qCol} IN (${placeholders})`);
              for (const item of arr) {
                params.push(serializeFilterValue(col === 'id' ? normalizeIdValue(item) : item, fieldDef));
              }
            }
          }
          if ('$nin' in rawVal) {
            const arr = Array.isArray(rawVal.$nin) ? rawVal.$nin : [];
            if (arr.length > 0) {
              const placeholders = arr.map(() => '?').join(', ');
              parts.push(`(${qCol} IS NULL OR ${qCol} NOT IN (${placeholders}))`);
              for (const item of arr) {
                params.push(serializeFilterValue(col === 'id' ? normalizeIdValue(item) : item, fieldDef));
              }
            }
          }
          if ('$gt' in rawVal) {
            parts.push(`${qCol} > ?`);
            params.push(serializeFilterValue(rawVal.$gt, fieldDef));
          }
          if ('$gte' in rawVal) {
            parts.push(`${qCol} >= ?`);
            params.push(serializeFilterValue(rawVal.$gte, fieldDef));
          }
          if ('$lt' in rawVal) {
            parts.push(`${qCol} < ?`);
            params.push(serializeFilterValue(rawVal.$lt, fieldDef));
          }
          if ('$lte' in rawVal) {
            parts.push(`${qCol} <= ?`);
            params.push(serializeFilterValue(rawVal.$lte, fieldDef));
          }
          if ('$regex' in rawVal) {
            const pattern = rawVal.$regex instanceof RegExp ? rawVal.$regex.source : String(rawVal.$regex);
            parts.push(`${qCol} REGEXP ?`);
            params.push(pattern);
          }
          continue;
        }
      }

      // Direct equality
      const val = col === 'id' ? normalizeIdValue(rawVal) : rawVal;
      parts.push(`${qCol} = ?`);
      params.push(serializeFilterValue(val, fieldDef));
    }

    return parts.length > 0 ? parts.join(' AND ') : '1=1';
  }

  _buildOrderByClause(sortSpec) {
    if (!sortSpec) return '';
    const orderParts = [];

    if (typeof sortSpec === 'string') {
      const tokens = sortSpec.trim().split(/\s+/).filter(Boolean);
      for (const token of tokens) {
        if (token.startsWith('-')) {
          orderParts.push(`${quoteCol(this._mapColumn(token.slice(1)))} DESC`);
        } else {
          orderParts.push(`${quoteCol(this._mapColumn(token.replace(/^\+/, '')))} ASC`);
        }
      }
    } else if (typeof sortSpec === 'object') {
      for (const [key, dir] of Object.entries(sortSpec)) {
        const direction = dir === -1 || dir === 'desc' || dir === 'DESC' ? 'DESC' : 'ASC';
        orderParts.push(`${quoteCol(this._mapColumn(key))} ${direction}`);
      }
    }

    return orderParts.length > 0 ? `ORDER BY ${orderParts.join(', ')}` : '';
  }

  _parseSelect(selectSpec) {
    if (!selectSpec) {
      return { includeHidden: new Set(), excludeFields: new Set(this.hiddenFields), onlyFields: null };
    }

    const includeHidden = new Set();
    const excludeFields = new Set(this.hiddenFields);
    let onlyFields = null;

    const tokens =
      typeof selectSpec === 'string'
        ? selectSpec.trim().split(/\s+/).filter(Boolean)
        : Object.entries(selectSpec).map(([k, v]) => (v ? k : `-${k}`));

    for (const token of tokens) {
      if (token.startsWith('+')) {
        const field = token.slice(1);
        includeHidden.add(field);
        excludeFields.delete(field);
      } else if (token.startsWith('-')) {
        const field = token.slice(1);
        excludeFields.add(field);
      } else {
        if (!onlyFields) onlyFields = new Set(['id', '_id']);
        onlyFields.add(token);
        excludeFields.delete(token);
      }
    }

    return { includeHidden, excludeFields, onlyFields };
  }

  _hydrateRow(row, selectSpec = null, lean = false) {
    if (!row) return null;

    const { excludeFields, onlyFields } = this._parseSelect(selectSpec);
    const data = {
      _id: row.id,
      id: row.id,
    };

    for (const [col, def] of Object.entries(this.fields)) {
      if (col === 'id') continue;
      if (excludeFields.has(col)) continue;
      if (onlyFields && !onlyFields.has(col)) continue;
      data[col] = fromSqliteValue(row[col], def);
    }

    if (this.timestamps) {
      if (!onlyFields || onlyFields.has('createdAt')) {
        data.createdAt = row.createdAt ? new Date(row.createdAt) : null;
      }
      if (!onlyFields || onlyFields.has('updatedAt')) {
        data.updatedAt = row.updatedAt ? new Date(row.updatedAt) : null;
      }
    }

    if (this.afterHydrate) {
      this.afterHydrate(data, row);
    }

    if (lean) {
      return data;
    }

    return this._wrapDocument(data, row);
  }

  _wrapDocument(data, rawRow = null) {
    const model = this;
    const originalData = { ...data };
    const doc = { ...data };

    Object.defineProperty(doc, '$__isNew', { value: !rawRow, enumerable: false, writable: true });
    Object.defineProperty(doc, '$__original', { value: originalData, enumerable: false, writable: true });

    Object.defineProperty(doc, 'isModified', {
      enumerable: false,
      value: (field) => {
        if (doc.$__isNew) return true;
        if (!field) {
          return Object.keys(model.fields).some((k) => doc[k] !== doc.$__original[k]);
        }
        return doc[field] !== doc.$__original[field];
      },
    });

    Object.defineProperty(doc, 'isNew', {
      enumerable: false,
      get: () => doc.$__isNew,
    });

    Object.defineProperty(doc, 'toObject', {
      enumerable: false,
      value: () => {
        const plain = { _id: doc._id || doc.id, id: doc.id || doc._id };
        for (const key of Object.keys(model.fields)) {
          if (doc[key] !== undefined && !model.hiddenFields.has(key)) {
            plain[key] = doc[key];
          }
        }
        if (model.timestamps) {
          if (doc.createdAt !== undefined) plain.createdAt = doc.createdAt;
          if (doc.updatedAt !== undefined) plain.updatedAt = doc.updatedAt;
        }
        return plain;
      },
    });

    Object.defineProperty(doc, 'toJSON', {
      enumerable: false,
      value: () => doc.toObject(),
    });

    Object.defineProperty(doc, 'save', {
      enumerable: false,
      value: async () => model._saveDocument(doc),
    });

    Object.defineProperty(doc, 'deleteOne', {
      enumerable: false,
      value: async () => model.findByIdAndDelete(doc.id || doc._id),
    });

    Object.defineProperty(doc, 'markModified', {
      enumerable: false,
      value: () => {},
    });

    for (const [name, fn] of Object.entries(this.methods)) {
      Object.defineProperty(doc, name, {
        enumerable: false,
        value: fn.bind(doc),
      });
    }

    return doc;
  }

  _applyDefaultsAndValidate(input, isNew = true) {
    const out = {};

    for (const [col, def] of Object.entries(this.fields)) {
      let val = input[col];

      if (val === undefined && isNew) {
        if (typeof def.default === 'function') {
          val = def.default();
        } else if (def.default !== undefined) {
          val = typeof def.default === 'object' && def.default !== null
            ? JSON.parse(JSON.stringify(def.default))
            : def.default;
        } else {
          val = null;
        }
      }

      if (val !== undefined) {
        if (def.required && (val === null || val === '')) {
          const msg = Array.isArray(def.required) ? def.required[1] : `${col} is required`;
          const err = new Error(msg);
          err.name = 'ValidationError';
          err.statusCode = 400;
          throw err;
        }

        if (val !== null && def.enum && !def.enum.includes(val)) {
          const err = new Error(`Invalid value for ${col}: ${val}`);
          err.name = 'ValidationError';
          err.statusCode = 400;
          throw err;
        }

        out[col] = val;
      }
    }

    return out;
  }

  _handleSqliteError(error) {
    if (error && (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || String(error.message).includes('UNIQUE constraint failed'))) {
      const match = String(error.message).match(/UNIQUE constraint failed:\s*[\w]+\.([\w]+)/);
      const field = match ? match[1] : 'field';
      const err = new Error(`Duplicate field value entered: ${field}. Please use another value.`);
      err.code = 11000;
      err.statusCode = 400;
      err.keyValue = { [field]: true };
      throw err;
    }
    throw error;
  }

  async _saveDocument(doc) {
    const isNew = Boolean(doc.$__isNew);
    if (this.preSave) {
      await this.preSave(doc, isNew);
    }

    const now = new Date().toISOString();
    const id = doc.id || doc._id || generateId();
    doc.id = id;
    doc._id = id;

    const db = getDb();

    if (isNew) {
      const prepared = this._applyDefaultsAndValidate(doc, true);
      const cols = ['id'];
      const vals = [id];

      for (const [col, def] of Object.entries(this.fields)) {
        if (col === 'id') continue;
        cols.push(quoteCol(col));
        vals.push(toSqliteValue(prepared[col], def));
      }

      if (this.timestamps) {
        cols.push(quoteCol('createdAt'), quoteCol('updatedAt'));
        const createdIso = doc.createdAt ? new Date(doc.createdAt).toISOString() : now;
        const updatedIso = doc.updatedAt ? new Date(doc.updatedAt).toISOString() : now;
        vals.push(createdIso, updatedIso);
      }

      const placeholders = cols.map(() => '?').join(', ');
      const sql = `INSERT INTO ${quoteCol(this.tableName)} (${cols.join(', ')}) VALUES (${placeholders})`;

      try {
        db.prepare(sql).run(...vals);
      } catch (err) {
        this._handleSqliteError(err);
      }
    } else {
      const sets = [];
      const vals = [];

      for (const [col, def] of Object.entries(this.fields)) {
        if (col === 'id') continue;
        if (doc[col] !== undefined) {
          sets.push(`${quoteCol(col)} = ?`);
          vals.push(toSqliteValue(doc[col], def));
        }
      }

      if (this.timestamps) {
        sets.push(`${quoteCol('updatedAt')} = ?`);
        vals.push(now);
      }

      if (sets.length > 0) {
        vals.push(id);
        const sql = `UPDATE ${quoteCol(this.tableName)} SET ${sets.join(', ')} WHERE id = ?`;
        try {
          db.prepare(sql).run(...vals);
        } catch (err) {
          this._handleSqliteError(err);
        }
      }
    }

    doc.$__isNew = false;
    doc.$__original = { ...doc };
    if (this.timestamps) {
      if (!doc.createdAt) doc.createdAt = new Date(now);
      doc.updatedAt = new Date(now);
    }
    return doc;
  }

  _executeQuery(query) {
    const db = getDb();
    const params = [];
    const whereSql = this._buildWhereClause(query._filter, params);
    const orderSql = this._buildOrderByClause(query._sort);

    let limitSql = '';
    if (query._mode === 'one') {
      limitSql = 'LIMIT 1';
    } else if (query._limit !== null && query._limit !== undefined) {
      limitSql = `LIMIT ${Math.max(0, Number(query._limit))}`;
      if (query._skip !== null && query._skip !== undefined) {
        limitSql += ` OFFSET ${Math.max(0, Number(query._skip))}`;
      }
    } else if (query._skip !== null && query._skip !== undefined && query._skip > 0) {
      limitSql = `LIMIT -1 OFFSET ${Math.max(0, Number(query._skip))}`;
    }

    const sql = `SELECT * FROM ${quoteCol(this.tableName)} WHERE ${whereSql} ${orderSql} ${limitSql}`;

    if (query._mode === 'one') {
      const row = db.prepare(sql).get(...params);
      return this._hydrateRow(row, query._select, query._lean);
    }

    const rows = db.prepare(sql).all(...params);
    return rows.map((row) => this._hydrateRow(row, query._select, query._lean));
  }

  find(filter = {}) {
    return new Query(this, 'many', filter);
  }

  findOne(filter = {}) {
    return new Query(this, 'one', filter);
  }

  findById(id) {
    if (!id) return new Query(this, 'one', { id: '__INVALID_NULL_ID__' });
    return new Query(this, 'one', { id: normalizeIdValue(id) });
  }

  async create(data) {
    if (Array.isArray(data)) {
      return this.insertMany(data);
    }
    const prepared = this._applyDefaultsAndValidate(data || {}, true);
    const doc = this._wrapDocument(prepared, null);
    if (data._id || data.id) {
      const id = normalizeIdValue(data._id || data.id);
      doc.id = id;
      doc._id = id;
    }
    if (data.createdAt) doc.createdAt = data.createdAt;
    if (data.updatedAt) doc.updatedAt = data.updatedAt;
    return this._saveDocument(doc);
  }

  async insertMany(items = []) {
    if (!Array.isArray(items) || items.length === 0) return [];
    const results = [];
    // Synchronous transaction wrapper for atomicity
    const db = getDb();
    db.exec('BEGIN');
    try {
      for (const item of items) {
        const created = await this.create(item);
        results.push(created);
      }
      db.exec('COMMIT');
      return results;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  _extractUpdateFields(update = {}, isInsert = false) {
    const out = {};
    if (update.$set && typeof update.$set === 'object') {
      Object.assign(out, update.$set);
    }
    if (isInsert && update.$setOnInsert && typeof update.$setOnInsert === 'object') {
      Object.assign(out, update.$setOnInsert);
    }
    for (const [k, v] of Object.entries(update)) {
      if (!k.startsWith('$')) {
        out[k] = v;
      }
    }
    return out;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    if (!id) return null;
    return this.findOneAndUpdate({ id: normalizeIdValue(id) }, update, options);
  }

  async findOneAndUpdate(filter, update, options = {}) {
    const db = getDb();
    const existing = await this.findOne(filter);

    if (!existing) {
      if (options.upsert) {
        const base = {};
        for (const [k, v] of Object.entries(filter || {})) {
          if (!k.startsWith('$') && (typeof v !== 'object' || v === null)) {
            base[this._mapColumn(k)] = v;
          }
        }
        const updateFields = this._extractUpdateFields(update, true);
        if (this.preUpdate) {
          await this.preUpdate(updateFields);
        }
        return this.create({ ...base, ...updateFields });
      }
      return null;
    }

    const prevSnapshot = options.new === false ? this._hydrateRow({ ...existing, id: existing.id }, null, false) : null;
    const updateFields = this._extractUpdateFields(update, false);
    if (this.preUpdate) {
      await this.preUpdate(updateFields);
    }

    const sets = [];
    const vals = [];
    const now = new Date().toISOString();
    const jsonMutations = {};

    for (const [rawKey, rawVal] of Object.entries(updateFields)) {
      if (rawKey === '_id' || rawKey === 'id') continue;
      if (rawKey.includes('.')) {
        const [topKey, ...restPath] = rawKey.split('.');
        if (this.fields[topKey]?.type === 'json') {
          if (!jsonMutations[topKey]) {
            const cur = existing[topKey];
            jsonMutations[topKey] =
              cur && typeof cur === 'object' ? JSON.parse(JSON.stringify(cur)) : {};
          }
          let cursor = jsonMutations[topKey];
          for (let i = 0; i < restPath.length - 1; i += 1) {
            const seg = restPath[i];
            if (!cursor[seg] || typeof cursor[seg] !== 'object') {
              cursor[seg] = {};
            }
            cursor = cursor[seg];
          }
          cursor[restPath[restPath.length - 1]] = rawVal;
        }
        continue;
      }
      const def = this._getFieldDef(rawKey);
      if (!this.fields[rawKey]) continue;
      sets.push(`${quoteCol(rawKey)} = ?`);
      vals.push(toSqliteValue(rawVal, def));
    }

    for (const [jsonKey, jsonVal] of Object.entries(jsonMutations)) {
      sets.push(`${quoteCol(jsonKey)} = ?`);
      vals.push(toSqliteValue(jsonVal, this.fields[jsonKey]));
    }

    if (this.timestamps) {
      sets.push(`${quoteCol('updatedAt')} = ?`);
      vals.push(now);
    }

    if (sets.length > 0) {
      vals.push(existing.id);
      const sql = `UPDATE ${quoteCol(this.tableName)} SET ${sets.join(', ')} WHERE id = ?`;
      try {
        db.prepare(sql).run(...vals);
      } catch (err) {
        this._handleSqliteError(err);
      }
    }

    if (options.new === false) {
      return prevSnapshot;
    }
    return this.findById(existing.id);
  }

  async findByIdAndDelete(id) {
    if (!id) return null;
    return this.findOneAndDelete({ id: normalizeIdValue(id) });
  }

  async findOneAndDelete(filter) {
    const existing = await this.findOne(filter);
    if (!existing) return null;
    const db = getDb();
    db.prepare(`DELETE FROM ${quoteCol(this.tableName)} WHERE id = ?`).run(existing.id);
    return existing;
  }

  async updateMany(filter = {}, update = {}) {
    const db = getDb();
    const updateFields = this._extractUpdateFields(update, false);
    if (this.preUpdate) {
      await this.preUpdate(updateFields);
    }

    const sets = [];
    const setVals = [];
    const now = new Date().toISOString();

    const dotUpdates = [];
    for (const [rawKey, rawVal] of Object.entries(updateFields)) {
      if (rawKey === '_id' || rawKey === 'id') continue;
      if (rawKey.includes('.')) {
        dotUpdates.push([rawKey, rawVal]);
        continue;
      }
      if (!this.fields[rawKey]) continue;
      const def = this._getFieldDef(rawKey);
      sets.push(`${quoteCol(rawKey)} = ?`);
      setVals.push(toSqliteValue(rawVal, def));
    }

    if (dotUpdates.length > 0) {
      const rows = await this.find(filter);
      for (const row of rows) {
        const patch = {};
        for (const [k, v] of dotUpdates) patch[k] = v;
        await this.findByIdAndUpdate(row.id, { $set: patch });
      }
      if (sets.length === 0) {
        return { matchedCount: rows.length, modifiedCount: rows.length };
      }
    }

    if (this.timestamps) {
      sets.push(`${quoteCol('updatedAt')} = ?`);
      setVals.push(now);
    }

    if (sets.length === 0) {
      return { matchedCount: 0, modifiedCount: 0 };
    }

    const whereParams = [];
    const whereSql = this._buildWhereClause(filter, whereParams);
    const sql = `UPDATE ${quoteCol(this.tableName)} SET ${sets.join(', ')} WHERE ${whereSql}`;

    const info = db.prepare(sql).run(...setVals, ...whereParams);
    return {
      matchedCount: info.changes,
      modifiedCount: info.changes,
    };
  }

  async deleteMany(filter = {}) {
    const db = getDb();
    const params = [];
    const whereSql = this._buildWhereClause(filter, params);
    const sql = `DELETE FROM ${quoteCol(this.tableName)} WHERE ${whereSql}`;
    const info = db.prepare(sql).run(...params);
    return { deletedCount: info.changes };
  }

  async countDocuments(filter = {}) {
    const db = getDb();
    const params = [];
    const whereSql = this._buildWhereClause(filter, params);
    const sql = `SELECT COUNT(*) AS count FROM ${quoteCol(this.tableName)} WHERE ${whereSql}`;
    const row = db.prepare(sql).get(...params);
    return Number(row?.count || 0);
  }

  async distinct(field, filter = {}) {
    const db = getDb();
    const col = this._mapColumn(field);
    const params = [];
    const whereSql = this._buildWhereClause(filter, params);
    const sql = `SELECT DISTINCT ${quoteCol(col)} AS val FROM ${quoteCol(this.tableName)} WHERE ${whereSql} AND ${quoteCol(col)} IS NOT NULL`;
    const rows = db.prepare(sql).all(...params);
    const fieldDef = this._getFieldDef(col);
    return rows.map((r) => fromSqliteValue(r.val, fieldDef));
  }

  async exists(filter = {}) {
    const db = getDb();
    const params = [];
    const whereSql = this._buildWhereClause(filter, params);
    const sql = `SELECT id FROM ${quoteCol(this.tableName)} WHERE ${whereSql} LIMIT 1`;
    const row = db.prepare(sql).get(...params);
    return row ? { _id: row.id } : null;
  }
}

export default BaseModel;
