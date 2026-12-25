import BaseModel from '../db/BaseModel.js';

const STATUS_TYPES = ['active', 'inactive', 'deleted'];
export const DEFAULT_AVATAR = '/default-avatar.png';

const Testimonial = new BaseModel({
  tableName: 'testimonials',
  fields: {
    customerName: { type: 'string', required: [true, 'Customer name is required'], trim: true },
    rating: { type: 'number', required: [true, 'Rating is required'] },
    review: { type: 'string', required: [true, 'Review text is required'], trim: true },
    avatarImage: { type: 'string', trim: true, default: '' },
    status: { type: 'string', enum: STATUS_TYPES, default: 'active' },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
    image: { type: 'string', default: '' },
  },
  preSave(doc) {
    if (doc.avatarImage) doc.image = doc.avatarImage;
    else if (doc.image) doc.avatarImage = doc.image;
  },
  preUpdate(update) {
    if (update.avatarImage !== undefined) update.image = update.avatarImage;
    else if (update.image !== undefined) update.avatarImage = update.image;
  },
});

export { STATUS_TYPES };
export default Testimonial;
