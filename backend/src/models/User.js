import bcrypt from 'bcrypt';
import BaseModel from '../db/BaseModel.js';

const User = new BaseModel({
  tableName: 'users',
  fields: {
    name: { type: 'string', required: [true, 'Name is required'], trim: true },
    email: { type: 'string', required: [true, 'Email is required'], trim: true, lowercase: true },
    password: { type: 'string', required: [true, 'Password is required'] },
    role: { type: 'string', enum: ['admin', 'manager'], default: 'manager' },
    isActive: { type: 'boolean', default: true },
    accountStatus: {
      type: 'string',
      enum: ['Active', 'Inactive', 'Suspended', 'Deleted'],
      default: 'Active',
    },
    lastPasswordChangedAt: { type: 'date', default: null },
    mustChangePassword: { type: 'boolean', default: true },
    lastLogin: { type: 'date', default: null },
    createdBy: { type: 'string', default: null },
    passwordResetToken: { type: 'string', default: null, hidden: true },
    passwordResetExpires: { type: 'date', default: null },
  },
  async preSave(doc) {
    if (doc.isModified('password') && doc.password && !String(doc.password).startsWith('$2')) {
      const salt = await bcrypt.genSalt(10);
      doc.password = await bcrypt.hash(doc.password, salt);
      doc.lastPasswordChangedAt = new Date();
    }
    if (doc.isModified('isActive') || doc.isNew) {
      if (!doc.isActive) {
        doc.accountStatus = doc.accountStatus === 'Deleted' ? 'Deleted' : 'Inactive';
      } else if (!['Suspended', 'Deleted'].includes(doc.accountStatus)) {
        doc.accountStatus = 'Active';
      }
    }
  },
  methods: {
    async comparePassword(enteredPassword) {
      return bcrypt.compare(enteredPassword, this.password);
    },
  },
});

export default User;
