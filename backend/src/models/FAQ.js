import BaseModel from '../db/BaseModel.js';

const STATUS_TYPES = ['active', 'inactive', 'deleted'];

const FAQ = new BaseModel({
  tableName: 'faqs',
  fields: {
    displayOrder: { type: 'number', default: 0 },
    question: { type: 'string', required: [true, 'Question is required'], trim: true },
    answer: { type: 'string', required: [true, 'Answer is required'], trim: true },
    status: { type: 'string', enum: STATUS_TYPES, default: 'active' },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
    order: { type: 'number', default: 0 },
  },
  preSave(doc) {
    if (doc.displayOrder !== undefined && doc.displayOrder !== null) {
      doc.order = doc.displayOrder;
    } else if (doc.order !== undefined && doc.order !== null) {
      doc.displayOrder = doc.order;
    }
  },
});

export { STATUS_TYPES };
export default FAQ;
