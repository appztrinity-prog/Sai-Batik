import BaseModel from '../db/BaseModel.js';

const PasswordResetToken = new BaseModel({
  tableName: 'password_reset_tokens',
  fields: {
    email: { type: 'string', required: true, trim: true, lowercase: true },
    tokenHash: { type: 'string', required: true },
    accountType: { type: 'string', enum: ['admin', 'manager'], required: true },
    accountId: { type: 'string', required: true },
    expiresAt: { type: 'date', required: true },
    usedAt: { type: 'date', default: null },
  },
});

export default PasswordResetToken;
