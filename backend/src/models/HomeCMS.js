import BaseModel from '../db/BaseModel.js';

export const getDefaultHomeCMS = () => ({
  storeName: 'Sai Batik',
  logo: '/logo.png',
  supermarketTimings: '8:00 AM - 10:00 PM',
  foodCornerTimings: '11:00 AM - 11:00 PM',
  featuresSection: {
    items: [
      { title: 'Authentic Craft', description: 'Hand-dyed Sri Lankan batik', icon: 'check' },
      { title: 'Seasonal Offers', description: 'Exclusive collection deals', icon: 'tag' },
      { title: 'Natural Fabrics', description: '100% pure cotton & silk', icon: 'heart' },
      { title: 'Personal Service', description: 'Dedicated styling support', icon: 'headphones' },
    ],
  },
  aboutSection: {
    bulletPoints: [
      'Handcrafted Sri Lankan batik sarees, shirts, and dresses',
      'Traditional wax-resist dyeing by skilled master artisans',
      'Breathable pure cotton and silk heritage textiles',
      'Timeless artistry paired with attentive customer care',
    ],
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1200',
    buttonText: 'Learn More',
  },
  foodCornerPromo: {
    badge: 'RESTAURANT',
    title: 'DELICIOUS FOOD',
    highlight: 'MADE FRESH',
    description: 'Tasty | Healthy | Affordable\nExperience premium biryani and authentic meals prepared by our expert chefs.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    buttonText: 'Order Now',
    buttonLink: '/food-corner',
  },
});

const HomeCMS = new BaseModel({
  tableName: 'cms',
  fields: {
    storeName: { type: 'string', required: [true, 'Store name is required'], trim: true, default: 'Sai Batik' },
    logo: { type: 'string', default: '/logo.png' },
    supermarketTimings: { type: 'string', default: '8:00 AM - 10:00 PM' },
    foodCornerTimings: { type: 'string', default: '11:00 AM - 11:00 PM' },
    featuresSection: { type: 'json', default: () => getDefaultHomeCMS().featuresSection },
    aboutSection: { type: 'json', default: () => getDefaultHomeCMS().aboutSection },
    foodCornerPromo: { type: 'json', default: () => getDefaultHomeCMS().foodCornerPromo },
    updatedBy: { type: 'string', default: null },
  },
});

export default HomeCMS;
