import BaseModel from '../db/BaseModel.js';

const OfferBanner = new BaseModel({
  tableName: 'offer_banners',
  fields: {
    heroImage: { type: 'string', trim: true, default: '' },
    heroTitle: { type: 'string', trim: true, default: 'Exclusive Offers & Deals' },
    heroSubtitle: { type: 'string', trim: true, default: 'Save big every day' },
    heroDescription: {
      type: 'string',
      trim: true,
      default: 'Discover handpicked seasonal offers across our Sri Lankan batik fashion and traditional artistry collections.',
    },
    heroButtonText: { type: 'string', trim: true, default: 'Shop Offers' },
    heroButtonLink: { type: 'string', trim: true, default: '#offers' },
    promoImage: { type: 'string', trim: true, default: '' },
    promoTitle: { type: 'string', trim: true, default: 'Weekend Specials' },
    promoSubtitle: { type: 'string', trim: true, default: 'Limited time only' },
    promoDescription: { type: 'string', trim: true, default: '' },
    promoButtonText: { type: 'string', trim: true, default: 'Explore Now' },
    promoButtonLink: { type: 'string', trim: true, default: '#offers' },
    updatedBy: { type: 'string', default: null },
  },
});

export default OfferBanner;
