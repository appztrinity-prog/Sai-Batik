import bcrypt from 'bcrypt';
import BaseModel from '../db/BaseModel.js';

const ManagerAccount = new BaseModel({
  tableName: 'managers',
  fields: {
    name: { type: 'string', required: [true, 'Name is required'], trim: true },
    email: { type: 'string', required: [true, 'Email is required'], trim: true, lowercase: true },
    password: { type: 'string', required: [true, 'Password is required'], hidden: true },
    role: { type: 'string', enum: ['manager'], default: 'manager' },
    isActive: { type: 'boolean', default: true },
    lastLogin: { type: 'date', default: null },
    passwordResetToken: { type: 'string', default: null, hidden: true },
    passwordResetExpires: { type: 'date', default: null },
  },
  async preSave(doc) {
    if (doc.isModified('password') && doc.password && !String(doc.password).startsWith('$2')) {
      const salt = await bcrypt.genSalt(10);
      doc.password = await bcrypt.hash(doc.password, salt);
    }
  },
  methods: {
    async comparePassword(enteredPassword) {
      return bcrypt.compare(enteredPassword, this.password);
    },
  },
});

export default ManagerAccount;
