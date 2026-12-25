import BaseModel from '../db/BaseModel.js';

export const OFFER_CATEGORY_STATUS = ['active', 'inactive'];

const OfferCategory = new BaseModel({
  tableName: 'offer_categories',
  fields: {
    name: { type: 'string', required: [true, 'Category name is required'], trim: true },
    slug: { type: 'string', trim: true, lowercase: true, default: null },
    description: { type: 'string', trim: true, default: '' },
    icon: { type: 'string', trim: true, default: '' },
    status: { type: 'string', enum: OFFER_CATEGORY_STATUS, default: 'active' },
    sortOrder: { type: 'number', default: 0 },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
  },
});

export default OfferCategory;
