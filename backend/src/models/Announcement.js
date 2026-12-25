import BaseModel from '../db/BaseModel.js';

export const ANNOUNCEMENT_STATUSES = [
  'active',
  'inactive',
  'draft',
  'expired',
  'deleted',
  'scheduled',
];

const Announcement = new BaseModel({
  tableName: 'announcements',
  fields: {
    title: { type: 'string', required: [true, 'Announcement title is required'], trim: true },
    description: { type: 'string', required: [true, 'Announcement description is required'], trim: true },
    discountPercentage: { type: 'number', default: 0 },
    bannerImage: { type: 'string', trim: true, default: '' },
    status: { type: 'string', enum: ANNOUNCEMENT_STATUSES, default: 'draft' },
    startDate: { type: 'date', required: [true, 'Start date is required'] },
    endDate: { type: 'date', required: [true, 'End date is required'] },
    isExpired: { type: 'boolean', default: false },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
    image: { type: 'string', default: '' },
    offerPercentage: { type: 'number', default: 0 },
  },
  preSave(doc) {
    if (doc.bannerImage) doc.image = doc.bannerImage;
    else if (doc.image) doc.bannerImage = doc.image;

    if (doc.discountPercentage !== undefined) {
      doc.offerPercentage = doc.discountPercentage;
    } else if (doc.offerPercentage !== undefined) {
      doc.discountPercentage = doc.offerPercentage;
    }
  },
  preUpdate(update) {
    if (update.bannerImage !== undefined) update.image = update.bannerImage;
    else if (update.image !== undefined) update.bannerImage = update.image;

    if (update.discountPercentage !== undefined) {
      update.offerPercentage = update.discountPercentage;
    } else if (update.offerPercentage !== undefined) {
      update.discountPercentage = update.offerPercentage;
    }
  },
});

export default Announcement;
