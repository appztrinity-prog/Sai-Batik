import BaseModel from '../db/BaseModel.js';

export const AboutIntroduction = new BaseModel({
  tableName: 'about_introduction',
  fields: {
    badge_text: { type: 'string', default: '' },
    main_heading: { type: 'string', default: '' },
    highlight_heading: { type: 'string', default: '' },
    description_1: { type: 'string', default: '' },
    description_2: { type: 'string', default: '' },
    description_3: { type: 'string', default: '' },
    description_4: { type: 'string', default: '' },
    pillar_1: { type: 'string', default: '' },
    pillar_2: { type: 'string', default: '' },
    pillar_3: { type: 'string', default: '' },
    pillar_4: { type: 'string', default: '' },
    button1_text: { type: 'string', default: 'Explore Products' },
    button1_url: { type: 'string', default: '/products' },
    button2_text: { type: 'string', default: 'Contact Us' },
    button2_url: { type: 'string', default: '/contact' },
    serving_badge_text: { type: 'string', default: '' },
    image: { type: 'string', default: '' },
    display_order: { type: 'number', default: 1 },
    is_active: { type: 'boolean', default: true },
  },
});

export const AboutStory = new BaseModel({
  tableName: 'about_story',
  fields: {
    title: { type: 'string', default: 'Our Story' },
    description: { type: 'string', default: '' },
    image: { type: 'string', default: '' },
    is_active: { type: 'boolean', default: true },
  },
});

export const AboutStoryTimeline = new BaseModel({
  tableName: 'about_story_timeline',
  fields: {
    title: { type: 'string', required: true, trim: true },
    subtitle: { type: 'string', default: '', trim: true },
    description: { type: 'string', default: '' },
    icon: { type: 'string', default: 'FiCalendar' },
    display_order: { type: 'number', default: 0 },
    is_active: { type: 'boolean', default: true },
  },
});

export const AboutValues = new BaseModel({
  tableName: 'about_values',
  fields: {
    title: { type: 'string', required: true, trim: true },
    description: { type: 'string', default: '' },
    icon: { type: 'string', default: 'FiTarget' },
    display_order: { type: 'number', default: 0 },
    is_active: { type: 'boolean', default: true },
  },
});

export const AboutOffers = new BaseModel({
  tableName: 'about_offers',
  fields: {
    title: { type: 'string', required: true, trim: true },
    description: { type: 'string', required: true, trim: true },
    image: { type: 'string', required: true, trim: true },
    display_order: { type: 'number', default: 0 },
    is_active: { type: 'boolean', default: true },
  },
});

export const AboutStatistics = new BaseModel({
  tableName: 'about_statistics',
  fields: {
    title: { type: 'string', required: true, trim: true },
    value: { type: 'number', default: 0 },
    suffix: { type: 'string', default: '' },
    icon: { type: 'string', default: 'FiUsers' },
    display_order: { type: 'number', default: 0 },
    is_active: { type: 'boolean', default: true },
  },
});

export const AboutOwner = new BaseModel({
  tableName: 'about_owner',
  fields: {
    owner_name: { type: 'string', default: '' },
    designation: { type: 'string', default: '' },
    quote: { type: 'string', default: '' },
    phone: { type: 'string', default: '' },
    email: { type: 'string', default: '' },
    address: { type: 'string', default: '' },
    since_year: { type: 'string', default: '2022' },
    experience_text: { type: 'string', default: '' },
    badge_text: { type: 'string', default: 'Founder & Owner' },
    profile_photo: { type: 'string', default: '' },
    is_active: { type: 'boolean', default: true },
  },
});

export default {
  AboutIntroduction,
  AboutStory,
  AboutStoryTimeline,
  AboutValues,
  AboutOffers,
  AboutStatistics,
  AboutOwner,
};
