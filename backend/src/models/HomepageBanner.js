import BaseModel from '../db/BaseModel.js';

const STATUS_TYPES = ['active', 'inactive', 'draft', 'deleted'];

const HomepageBanner = new BaseModel({
  tableName: 'homepage_banners',
  fields: {
    headingLine1: { type: 'string', required: [true, 'Heading line 1 is required'], trim: true },
    headingLine2: { type: 'string', required: [true, 'Heading line 2 is required'], trim: true },
    headingLine3: { type: 'string', required: [true, 'Heading line 3 is required'], trim: true },
    subtitle: { type: 'string', required: [true, 'Subtitle is required'], trim: true },
    primaryButtonLabel: { type: 'string', required: [true, 'Primary button label is required'], trim: true },
    primaryButtonLink: { type: 'string', required: [true, 'Primary button link is required'], trim: true },
    secondaryButtonLabel: { type: 'string', trim: true, default: 'EXPLORE FOOD CORNER' },
    secondaryButtonLink: { type: 'string', trim: true, default: '/food-corner' },
    backgroundImage: { type: 'string', required: [true, 'Background image is required'], trim: true },
    status: { type: 'string', enum: STATUS_TYPES, default: 'active' },
    showOpenTimeCard: { type: 'boolean', default: true },
    cardTitle: { type: 'string', trim: true, default: 'Open Time' },
    supermarketLabel: { type: 'string', trim: true, default: 'Supermarket' },
    supermarketHours: { type: 'string', trim: true, default: '8:00 AM - 10:00 PM' },
    foodCornerLabel: { type: 'string', trim: true, default: 'Food Corner' },
    foodCornerHours: { type: 'string', trim: true, default: '6:00 PM - 10:00 PM (Weekend)' },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
  },
});

export { STATUS_TYPES };
export default HomepageBanner;
