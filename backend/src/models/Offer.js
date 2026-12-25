import BaseModel from '../db/BaseModel.js';

export const OFFER_DISCOUNT_TYPES = ['percentage', 'flat', 'bogo', 'combo'];
export const OFFER_DEPARTMENT_TYPES = ['Supermarket'];
export const OFFER_STATUS_TYPES = ['active', 'inactive', 'deleted'];

const Offer = new BaseModel({
  tableName: 'offers',
  fields: {
    title: { type: 'string', required: [true, 'Offer title is required'], trim: true },
    subtitle: { type: 'string', trim: true, default: '' },
    description: { type: 'string', trim: true, default: '' },
    category: { type: 'string', required: [true, 'Offer category is required'], trim: true },
    offerDepartment: { type: 'string', enum: OFFER_DEPARTMENT_TYPES, default: 'Supermarket' },
    discountType: { type: 'string', enum: OFFER_DISCOUNT_TYPES, default: 'percentage' },
    discountValue: { type: 'number', default: null },
    originalPrice: { type: 'number', default: null },
    offerPrice: { type: 'number', default: null },
    offerBadge: { type: 'string', trim: true, default: '' },
    image: { type: 'string', required: [true, 'Offer image is required'], trim: true },
    bannerImage: { type: 'string', trim: true, default: '' },
    startDate: { type: 'date', default: null },
    endDate: { type: 'date', default: null },
    buttonText: { type: 'string', trim: true, default: 'Enquiry' },
    buttonLink: { type: 'string', trim: true, default: '' },
    featured: { type: 'boolean', default: false },
    status: { type: 'string', enum: OFFER_STATUS_TYPES, default: 'active' },
    sortOrder: { type: 'number', default: 0 },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
  },
});

export default Offer;
