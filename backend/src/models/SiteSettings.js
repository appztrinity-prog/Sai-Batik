import BaseModel from '../db/BaseModel.js';

export const getDefaultSiteSettings = () => ({
  storeName: 'Sai Batik',
  storeLogo: '/logo.png',
  physicalAddress: '',
  supermarketOpeningHours: '8:00 AM - 10:00 PM',
  foodCornerOpeningHours: '11:00 AM - 11:00 PM',
  whatsappNumber: '',
});

const SiteSettings = new BaseModel({
  tableName: 'sitesettings',
  fields: {
    storeName: { type: 'string', trim: true, default: 'Sai Batik' },
    storeLogo: { type: 'string', default: '/logo.png' },
    physicalAddress: { type: 'string', default: '', trim: true },
    supermarketOpeningHours: { type: 'string', default: '8:00 AM - 10:00 PM', trim: true },
    foodCornerOpeningHours: { type: 'string', default: '11:00 AM - 11:00 PM', trim: true },
    whatsappNumber: { type: 'string', default: '', trim: true },
    updatedBy: { type: 'string', default: null },
  },
});

export default SiteSettings;
