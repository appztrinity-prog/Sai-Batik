import bcrypt from 'bcrypt';
import BaseModel from '../db/BaseModel.js';

const Manager = new BaseModel({
  tableName: 'manager_users',
  fields: {
    fullName: { type: 'string', required: [true, 'Full name is required'], trim: true },
    email: { type: 'string', required: [true, 'Email is required'], trim: true, lowercase: true },
    username: { type: 'string', required: [true, 'Username is required'], trim: true, lowercase: true },
    phoneNumber: { type: 'string', trim: true, default: '' },
    profileImage: { type: 'string', default: '' },
    passwordHash: { type: 'string', required: [true, 'Password is required'], hidden: true },
    role: { type: 'string', enum: ['manager'], default: 'manager' },
    status: { type: 'boolean', default: true },
    accountStatus: {
      type: 'string',
      enum: ['Active', 'Inactive', 'Suspended', 'Deleted'],
      default: 'Active',
    },
    lastPasswordChangedAt: { type: 'date', default: null },
    lastLogin: { type: 'date', default: null },
    createdBy: { type: 'string', default: null },
    passwordResetToken: { type: 'string', default: null, hidden: true },
    passwordResetExpires: { type: 'date', default: null },
  },
  preSave(doc) {
    if (doc.isModified('status') || doc.isNew) {
      if (!doc.status) {
        doc.accountStatus = doc.accountStatus === 'Deleted' ? 'Deleted' : 'Inactive';
      } else if (!['Suspended', 'Deleted'].includes(doc.accountStatus)) {
        doc.accountStatus = 'Active';
      }
    }
    if (doc.isModified('passwordHash')) {
      doc.lastPasswordChangedAt = new Date();
    }
  },
  methods: {
    async comparePassword(enteredPassword) {
      return bcrypt.compare(enteredPassword, this.passwordHash);
    },
  },
  statics: {
    async hashPassword(plainPassword) {
      const salt = await bcrypt.genSalt(10);
      return bcrypt.hash(plainPassword, salt);
    },
  },
});

export default Manager;
