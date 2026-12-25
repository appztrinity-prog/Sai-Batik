import BaseModel from '../db/BaseModel.js';

const ActivityLog = new BaseModel({
  tableName: 'activity_logs',
  fields: {
    managerId: { type: 'string', default: null },
    userId: { type: 'string', default: null },
    userRole: { type: 'string', trim: true, default: '' },
    userName: { type: 'string', trim: true, default: '' },
    action: { type: 'string', required: true, trim: true, uppercase: true },
    module: { type: 'string', required: true, trim: true, uppercase: true },
    description: { type: 'string', required: true, trim: true },
  },
});

export default ActivityLog;
