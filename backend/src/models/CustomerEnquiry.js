import BaseModel from '../db/BaseModel.js';
import { ENQUIRY_STATUS_TYPES } from '../constants/enquiryStatuses.js';
import { getDb, generateId } from '../config/sqlite.js';

const ENQUIRY_TYPES = ['contact-us', 'product-enquiry'];
const SOURCE_TYPES = ['website', 'whatsapp'];

const syncReplyLogsTable = (enquiryId, replyLogs) => {
  if (!enquiryId || !Array.isArray(replyLogs)) return;
  const db = getDb();
  const existingRows = db
    .prepare('SELECT id FROM customer_enquiry_replies WHERE enquiryId = ?')
    .all(enquiryId);
  const existingIds = new Set(existingRows.map((r) => r.id));

  const insertStmt = db.prepare(
    'INSERT OR IGNORE INTO customer_enquiry_replies (id, enquiryId, replyMessage, repliedBy, repliedAt) VALUES (?, ?, ?, ?, ?)'
  );

  for (const log of replyLogs) {
    if (!log || !log.replyMessage) continue;
    const logId = String(log._id || log.id || generateId());
    log._id = logId;
    log.id = logId;
    if (!existingIds.has(logId)) {
      const repliedAt = log.repliedAt
        ? new Date(log.repliedAt).toISOString()
        : new Date().toISOString();
      insertStmt.run(
        logId,
        enquiryId,
        String(log.replyMessage).trim(),
        log.repliedBy ? String(log.repliedBy) : null,
        repliedAt
      );
    }
  }
};

const CustomerEnquiry = new BaseModel({
  tableName: 'customer_enquiries',
  fields: {
    enquiryType: { type: 'string', enum: ENQUIRY_TYPES, required: true },
    senderName: { type: 'string', trim: true, default: 'Guest Customer' },
    email: { type: 'string', required: [true, 'Email is required'], trim: true, lowercase: true },
    phone: { type: 'string', required: [true, 'Phone is required'], trim: true },
    subject: { type: 'string', trim: true, default: '' },
    message: { type: 'string', required: [true, 'Message is required'], trim: true },
    productName: { type: 'string', trim: true, default: '' },
    quantityRequired: { type: 'string', trim: true, default: '' },
    attachment: { type: 'string', trim: true, default: '' },
    status: { type: 'string', enum: ENQUIRY_STATUS_TYPES, default: 'New' },
    isRead: { type: 'boolean', default: false },
    adminNotes: { type: 'string', trim: true, default: '' },
    repliedAt: { type: 'date', default: null },
    repliedBy: { type: 'string', default: null },
    replyLogs: { type: 'json', default: () => [] },
    source: { type: 'string', enum: SOURCE_TYPES, default: 'website' },
  },
  preSave(doc) {
    if (Array.isArray(doc.replyLogs) && doc.replyLogs.length > 0) {
      for (const log of doc.replyLogs) {
        if (log && !log._id) {
          const id = generateId();
          log._id = id;
          log.id = id;
        }
      }
      if (doc.id && !doc.isNew) {
        syncReplyLogsTable(doc.id, doc.replyLogs);
      }
    }
  },
  afterHydrate(data) {
    if (!Array.isArray(data.replyLogs)) {
      data.replyLogs = [];
    }
  },
});

// Ensure child table stays in sync on initial create
const origSave = CustomerEnquiry._saveDocument.bind(CustomerEnquiry);
CustomerEnquiry._saveDocument = async (doc) => {
  const saved = await origSave(doc);
  if (Array.isArray(saved.replyLogs) && saved.replyLogs.length > 0) {
    syncReplyLogsTable(saved.id, saved.replyLogs);
  }
  return saved;
};

export { ENQUIRY_TYPES, SOURCE_TYPES };
export default CustomerEnquiry;
