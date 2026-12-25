import bcrypt from 'bcrypt';
import BaseModel from '../db/BaseModel.js';

const EmailVerification = new BaseModel({
  tableName: 'email_verifications',
  fields: {
    userId: { type: 'string', required: true },
    userModel: {
      type: 'string',
      required: true,
      enum: ['User', 'Admin', 'ManagerAccount', 'Manager'],
    },
    pendingEmail: { type: 'string', required: true, trim: true, lowercase: true },
    otpCode: { type: 'string', required: true },
    expiresAt: { type: 'date', required: true },
  },
  methods: {
    async compareOtp(enteredOtp) {
      return bcrypt.compare(enteredOtp, this.otpCode);
    },
  },
  statics: {
    async hashOtp(otp) {
      const salt = await bcrypt.genSalt(10);
      return bcrypt.hash(otp, salt);
    },
  },
});

export default EmailVerification;
