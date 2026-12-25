import BaseModel from '../db/BaseModel.js';

export const BANNER_PAGE_TYPES = [
  'home',
  'products',
  'faq',
  'contact',
];

export const normalizePageType = (value) => {
  const normalized = String(value || '').trim().toLowerCase();
  if (BANNER_PAGE_TYPES.includes(normalized)) return normalized;
  return normalized;
};

const Banner = new BaseModel({
  tableName: 'banners',
  fields: {
    pageType: {
      type: 'string',
      required: [true, 'Page type is required'],
      enum: BANNER_PAGE_TYPES,
      trim: true,
      lowercase: true,
    },
    badgeText: { type: 'string', trim: true, default: '' },
    title: { type: 'string', required: [true, 'Title is required'], trim: true },
    highlightedTitle: { type: 'string', trim: true, default: '' },
    description: { type: 'string', trim: true, default: '' },
    buttonText: { type: 'string', trim: true, default: '' },
    buttonUrl: { type: 'string', trim: true, default: '' },
    backgroundImage: { type: 'string', required: [true, 'Banner image is required'], trim: true },
    sideCardTitle: { type: 'string', trim: true, default: '' },
    sideCardDescription: { type: 'string', trim: true, default: '' },
    sideCardIcon: { type: 'string', trim: true, default: '' },
    overlayColor: { type: 'string', trim: true, default: '#0f172a' },
    overlayOpacity: { type: 'number', default: 0.55 },
    displayOrder: { type: 'number', default: 0 },
    isActive: { type: 'boolean', default: true },
    deletedAt: { type: 'date', default: null },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
  },
});

export default Banner;
export const BANNER_PAGE_NAMES = BANNER_PAGE_TYPES;
