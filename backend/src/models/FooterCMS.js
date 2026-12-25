import BaseModel from '../db/BaseModel.js';

export const getDefaultFooterCMS = () => ({
  brand: {
    logo: '/logo.png',
    description:
      'Celebrating Sri Lankan batik fashion and traditional artistry. Discover handcrafted batik sarees, shirts, dresses, and heritage textiles crafted by skilled artisans.',
  },
  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    whatsapp: 'https://wa.me/31659046526',
    tiktok: 'https://tiktok.com',
    youtube: 'https://youtube.com',
  },
  businessHours: {
    supermarket: '8:00 AM - 10:00 PM',
    foodCorner: '11:00 AM - 11:00 PM',
    specialNote: 'Sunday: 12:00 PM - 7:00 PM',
  },
  contact: {
    address: 'Amsterdam, Netherlands',
    phone: '+31659046526',
    email: 'info@winswereldwinkel.nl',
  },
  copyrightName: 'Sai Batik',
  quickLinks: [
    { label: 'Home', url: '/', order: 1, show: true },
    { label: 'About Us', url: '/about', order: 2, show: true },
    { label: 'Products', url: '/products', order: 3, show: true },
    { label: 'Food Corner', url: '/food-corner', order: 4, show: true },
    { label: 'Offers', url: '/offers', order: 5, show: true },
    { label: 'FAQ', url: '/faq', order: 6, show: true },
    { label: 'Contact Us', url: '/contact', order: 7, show: true },
  ],
  legalLinks: [
    { label: 'Terms & Conditions', url: '/terms', order: 1, show: true },
    { label: 'Privacy Policy', url: '/privacy', order: 2, show: true },
  ],
});

const FooterCMS = new BaseModel({
  tableName: 'footers',
  fields: {
    brand: { type: 'json', default: () => getDefaultFooterCMS().brand },
    socialLinks: { type: 'json', default: () => getDefaultFooterCMS().socialLinks },
    socialMediaLinks: { type: 'json', default: () => [] },
    quickLinks: { type: 'json', default: () => [] },
    legalLinks: { type: 'json', default: () => [] },
    businessHours: { type: 'json', default: () => getDefaultFooterCMS().businessHours },
    contact: { type: 'json', default: () => getDefaultFooterCMS().contact },
    businessHoursTitle: { type: 'string', default: 'BUSINESS HOURS', trim: true },
    supermarketLabel: { type: 'string', default: 'Supermarket', trim: true },
    foodCornerLabel: { type: 'string', default: 'Food Corner', trim: true },
    contactTitle: { type: 'string', default: 'CONTACT', trim: true },
    copyrightName: { type: 'string', default: 'Sai Batik', trim: true },
  },
});

export default FooterCMS;
