import BaseModel from '../db/BaseModel.js';

const Notification = new BaseModel({
  tableName: 'notifications',
  fields: {
    module: { type: 'string', required: true, trim: true, uppercase: true },
    title: { type: 'string', required: true, trim: true },
    status: { type: 'string', enum: ['unread', 'read'], default: 'unread' },
    enquiryId: { type: 'string', default: null },
    metadata: { type: 'json', default: () => ({}) },
  },
});

export default Notification;
