import Banner, { BANNER_PAGE_TYPES, normalizePageType } from '../models/Banner.js';

const defaults = [
  {
    pageType: 'home',
    badgeText: 'TRADITIONAL ARTISTRY',
    title: 'Sri Lankan',
    highlightedTitle: 'Batik Fashion',
    description: 'Handcrafted Sri Lankan batik fashion and traditional artistry, woven with timeless heritage.',
    buttonText: 'EXPLORE COLLECTIONS',
    buttonUrl: '/products',
    backgroundImage: '/images/home-banner-produce.jpg',
    sideCardTitle: 'Open Time',
    sideCardDescription: '',
    sideCardIcon: 'clock',
    overlayColor: '#0e4765',
    overlayOpacity: 0.35,
    displayOrder: 0,
    isActive: true,
  },
  {
    pageType: 'products',
    badgeText: 'OUR COLLECTIONS',
    title: 'Batik',
    highlightedTitle: 'Collections',
    description: 'Explore handcrafted Sri Lankan batik sarees, shirts, dresses, sarongs, and traditional artisanal textiles.',
    backgroundImage: '/images/products-hero-banner.png',
    overlayColor: '#000000',
    overlayOpacity: 0.5,
    displayOrder: 0,
    isActive: true,
  },
  {
    pageType: 'faq',
    badgeText: 'HELP CENTER',
    title: 'Frequently Asked Questions',
    highlightedTitle: '',
    description: 'Find answers about our products, services and store policies.',
    backgroundImage: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=2000',
    overlayColor: '#0f172a',
    overlayOpacity: 0.85,
    displayOrder: 0,
    isActive: true,
  },
  {
    pageType: 'contact',
    badgeText: 'GET IN TOUCH',
    title: 'Contact Us',
    highlightedTitle: '',
    description: 'We are here to help. Reach out anytime.',
    backgroundImage: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=2000',
    overlayColor: '#0f2d52',
    overlayOpacity: 0.9,
    displayOrder: 0,
    isActive: true,
  },
];

const migrateLegacyFields = async () => {
  const docs = await Banner.find({ deletedAt: null });
  let migrated = 0;

  for (const doc of docs) {
    const updates = {};

    if (!doc.pageType) {
      updates.pageType = normalizePageType(doc.pageType);
    }
    if (!doc.title) {
      updates.title = doc.title || '';
    }
    if (!doc.backgroundImage) {
      updates.backgroundImage = doc.backgroundImage || '';
    }

    if (Object.keys(updates).length) {
      await Banner.findByIdAndUpdate(doc._id, { $set: updates });
      migrated += 1;
    }
  }

  if (migrated) {
    console.log(`[Banners] Migrated ${migrated} legacy banner record(s).`);
  }
};

export const seedPageBanners = async () => {
  await migrateLegacyFields();

  for (const banner of defaults) {
    const existing = await Banner.findOne({
      pageType: banner.pageType,
      deletedAt: null,
    });
    if (existing) continue;

    await Banner.create(banner);
    console.log(`[Banners] Seeded default banner for: ${banner.pageType}`);
  }
};

export default seedPageBanners;
