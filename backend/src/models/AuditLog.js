import BaseModel from '../db/BaseModel.js';

const AuditLog = new BaseModel({
  tableName: 'audit_logs',
  fields: {
    userId: { type: 'string', default: null },
    accountType: { type: 'string', enum: ['admin', 'manager'], default: 'manager' },
    action: { type: 'string', required: true, trim: true, uppercase: true },
    module: { type: 'string', required: true, trim: true, uppercase: true },
    description: { type: 'string', required: true, trim: true },
    ipAddress: { type: 'string', default: '' },
    browser: { type: 'string', default: '' },
    device: { type: 'string', default: '' },
    userAgent: { type: 'string', default: '' },
  },
});

export default AuditLog;
