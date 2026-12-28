export const ABOUT_STORY_IMAGE = '/images/premium_supermarket_hero.png';

export const defaultAboutStats = [
  { value: 15, suffix: 'K+', label: 'Happy Customers' },
  { value: 500, suffix: '+', label: 'Products' },
  { value: 50, suffix: '+', label: 'Categories' },
  { value: 99, suffix: '%', label: 'Customer Satisfaction' },
];

export const defaultAboutOfferings = [
  {
    id: '1',
    title: 'Handcrafted Batik Sarees',
    description: 'Traditional wax-resist dyed silk and cotton sarees.',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600',
    isActive: true,
  },
  {
    id: '2',
    title: 'Batik Shirts & Apparel',
    description: 'Contemporary Sri Lankan batik fashion for everyday elegance.',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=600',
    isActive: true,
  },
  {
    id: '3',
    title: 'Artisanal Sarongs & Shawls',
    description: 'Authentic hand-dyed weaves in vibrant heritage motifs.',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600',
    isActive: true,
  },
  {
    id: '4',
    title: 'Traditional Batik Artistry',
    description: 'Bespoke wall hangings, textiles, and cultural pieces.',
    image: 'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&q=80&w=600',
    isActive: true,
  },
];

export const defaultAboutPage = {
  heroEyebrow: 'ABOUT SAI BATIK',
  heroHeading: 'Celebrating Sri Lankan Batik Fashion & Traditional Artistry in',
  heroHighlight: 'Every Thread',
  heroBadge: 'Authentic Craftsmanship Since 2022',
  heroParagraphs: [
    'Founded in July 2022, Sai Batik is dedicated to preserving and sharing Sri Lankan batik fashion and traditional artistry with modern elegance.',
    'Every piece in our collection is crafted using time-honoured wax-resist dyeing techniques, blending rich cultural heritage with contemporary silhouettes.',
    'From hand-dyed batik sarees and tailored shirts to artisanal sarongs and textiles, our studio celebrates skilled Sri Lankan craftspeople.',
    'We take pride in offering authentic quality, vibrant natural-inspired palettes, and warm personal service for every occasion.',
  ],
  heroHighlights: ['Sri Lankan batik fashion', 'traditional artistry', 'wax-resist dyeing', 'handcrafted sarees', 'artisanal textiles'],
  heroDescription:
    'Founded in July 2022, Sai Batik celebrates Sri Lankan batik fashion and traditional artistry — bringing handcrafted, wax-resist dyed textiles and timeless designs to every wardrobe.',
  heroImage:
    'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1400',
  button1Text: 'Explore Collections',
  button1Url: '/products',
  button2Text: 'Contact Us',
  button2Url: '/contact-us',
  heroDisplayOrder: 1,
  heroIsActive: true,
  storyTitle: 'Our Story',
  storyDescription:
    'Established on 01 July 2022 with a passion for Sri Lankan batik fashion and traditional artistry — uniting skilled artisans, intricate hand-waxed motifs, and timeless wearable craft under one roof.',
  storyTimeline: [
    {
      marker: 'July 2022',
      title: 'Studio Founded',
      description: 'Sai Batik began with a vision to showcase authentic Sri Lankan batik fashion and traditional artistry.',
    },
    {
      marker: 'Artisan Network',
      title: 'Artisan Collaborations',
      description: 'We partnered with master batik craftspeople to preserve traditional wax-resist dyeing methods.',
    },
    {
      marker: 'Signature Line',
      title: 'Signature Collections',
      description: 'Launched our curated range of batik sarees, shirts, dresses, sarongs, and artisanal textiles.',
    },
    {
      marker: 'Today',
      title: 'Trusted Destination for Sri Lankan Batik',
      description: 'Proudly serving fashion and heritage enthusiasts with handcrafted batik pieces and warm personal service.',
    },
  ],
  storyImage: ABOUT_STORY_IMAGE,
  missionTitle: 'Our Mission',
  missionDescription:
    'To preserve Sri Lankan batik fashion and traditional artistry while making authentic handcrafted garments accessible and wearable every day.',
  visionTitle: 'Our Vision',
  visionDescription:
    'To be a leading ambassador of Sri Lankan batik craftsmanship, celebrated for artistry, originality, and timeless quality.',
  promiseTitle: 'Our Promise',
  promiseDescription:
    'Authentic hand-dyed artistry, fine natural fabrics, and attentive care on every visit.',
  mvpCards: [
    { title: 'Our Mission', icon: 'FiTarget', description: 'To preserve Sri Lankan batik fashion and traditional artistry while making authentic handcrafted garments accessible and wearable every day.', displayOrder: 1, isActive: true },
    { title: 'Our Vision', icon: 'FiEye', description: 'To be a leading ambassador of Sri Lankan batik craftsmanship, celebrated for artistry, originality, and timeless quality.', displayOrder: 2, isActive: true },
    { title: 'Our Promise', icon: 'FiHeart', description: 'Authentic hand-dyed artistry, fine natural fabrics, and attentive care on every visit.', displayOrder: 3, isActive: true },
  ],
  stats: defaultAboutStats,
  offerings: defaultAboutOfferings,
  owner: {
    name: 'Raguparan Murugamoorthy',
    designation: 'Founder & Owner',
    yearsServing: '5+ Years Celebrating Batik Craft',
    quote:
      'Our goal is to honour Sri Lankan batik fashion and traditional artistry by bringing handcrafted, meaningful designs to every customer.',
    badge: 'Founder & Owner',
    phone: '+31659046526',
    email: '',
    location: 'Leeuwenstraat 36, 1211 EV, Hilversum',
    photo: '/images/owner-raguparan.png',
    sinceYear: '2022',
    isActive: true,
  },
};

export const mergeAboutPage = (data) => ({
  heroEyebrow: data?.heroEyebrow || defaultAboutPage.heroEyebrow,
  heroHeading: data?.heroHeading || defaultAboutPage.heroHeading,
  heroHighlight: data?.heroHighlight || defaultAboutPage.heroHighlight,
  heroBadge: data?.heroBadge || defaultAboutPage.heroBadge,
  heroDescription: data?.heroDescription || defaultAboutPage.heroDescription,
  heroParagraphs:
    Array.isArray(data?.heroParagraphs) && data.heroParagraphs.length
      ? data.heroParagraphs
      : defaultAboutPage.heroParagraphs,
  heroPillars: Array.isArray(data?.heroPillars) ? data.heroPillars : ['', '', '', ''],
  heroHighlights: data?.heroHighlights || defaultAboutPage.heroHighlights,
  heroImage: data?.heroImage || defaultAboutPage.heroImage,
  button1Text: data?.button1Text || defaultAboutPage.button1Text,
  button1Url: data?.button1Url || defaultAboutPage.button1Url,
  button2Text: data?.button2Text || defaultAboutPage.button2Text,
  button2Url: data?.button2Url || defaultAboutPage.button2Url,
  heroDisplayOrder: data?.heroDisplayOrder ?? defaultAboutPage.heroDisplayOrder,
  heroIsActive: data?.heroIsActive !== false,
  storyTitle: data?.storyTitle || defaultAboutPage.storyTitle,
  storyDescription: data?.storyDescription || defaultAboutPage.storyDescription,
  storyTimeline:
    Array.isArray(data?.storyTimeline) && data.storyTimeline.length
      ? data.storyTimeline
      : defaultAboutPage.storyTimeline,
  storyImage: data?.storyImage || defaultAboutPage.storyImage,
  missionTitle: data?.missionTitle || defaultAboutPage.missionTitle,
  missionDescription: data?.missionDescription || defaultAboutPage.missionDescription,
  visionTitle: data?.visionTitle || defaultAboutPage.visionTitle,
  visionDescription: data?.visionDescription || defaultAboutPage.visionDescription,
  promiseTitle: data?.promiseTitle || defaultAboutPage.promiseTitle,
  promiseDescription: data?.promiseDescription || defaultAboutPage.promiseDescription,
  mvpCards:
    Array.isArray(data?.mvpCards) && data.mvpCards.length
      ? data.mvpCards
      : defaultAboutPage.mvpCards,
  stats:
    Array.isArray(data?.stats) && data.stats.length
      ? data.stats
      : defaultAboutPage.stats,
  offerings:
    Array.isArray(data?.offerings) && data.offerings.length
      ? data.offerings
      : defaultAboutPage.offerings,
  owner: { ...defaultAboutPage.owner, ...data?.owner },
});

export const emptyAboutPageForm = () => structuredClone(defaultAboutPage);

export const emptyAboutSectionForm = () => ({
  buttonText: '',
  bulletPoints: [],
  image: '',
});
