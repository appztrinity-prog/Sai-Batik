export const SCHEMA_SQL = `
-- 1. Admins
CREATE TABLE IF NOT EXISTS admins (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
  isActive INTEGER NOT NULL DEFAULT 1,
  lastLogin TEXT,
  passwordResetToken TEXT,
  passwordResetExpires TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 2. Users (Portal users: admin & manager)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'manager' CHECK (role IN ('admin', 'manager')),
  isActive INTEGER NOT NULL DEFAULT 1,
  accountStatus TEXT NOT NULL DEFAULT 'Active' CHECK (accountStatus IN ('Active', 'Inactive', 'Suspended', 'Deleted')),
  lastPasswordChangedAt TEXT,
  mustChangePassword INTEGER NOT NULL DEFAULT 1,
  lastLogin TEXT,
  createdBy TEXT,
  passwordResetToken TEXT,
  passwordResetExpires TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 3. Manager Users (managerUsers)
CREATE TABLE IF NOT EXISTS manager_users (
  id TEXT PRIMARY KEY,
  fullName TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  phoneNumber TEXT NOT NULL DEFAULT '',
  profileImage TEXT NOT NULL DEFAULT '',
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'manager' CHECK (role IN ('manager')),
  status INTEGER NOT NULL DEFAULT 1,
  accountStatus TEXT NOT NULL DEFAULT 'Active' CHECK (accountStatus IN ('Active', 'Inactive', 'Suspended', 'Deleted')),
  lastPasswordChangedAt TEXT,
  lastLogin TEXT,
  createdBy TEXT,
  passwordResetToken TEXT,
  passwordResetExpires TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 4. Manager Accounts (managers)
CREATE TABLE IF NOT EXISTS managers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'manager' CHECK (role IN ('manager')),
  isActive INTEGER NOT NULL DEFAULT 1,
  lastLogin TEXT,
  passwordResetToken TEXT,
  passwordResetExpires TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 5. Password Reset Tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  tokenHash TEXT NOT NULL,
  accountType TEXT NOT NULL CHECK (accountType IN ('admin', 'manager')),
  accountId TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  usedAt TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_prt_email ON password_reset_tokens(email);
CREATE INDEX IF NOT EXISTS idx_prt_tokenHash ON password_reset_tokens(tokenHash);
CREATE INDEX IF NOT EXISTS idx_prt_expiresAt ON password_reset_tokens(expiresAt);

-- 6. Email Verifications
CREATE TABLE IF NOT EXISTS email_verifications (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  userModel TEXT NOT NULL CHECK (userModel IN ('User', 'Admin', 'ManagerAccount', 'Manager')),
  pendingEmail TEXT NOT NULL,
  otpCode TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ev_userId ON email_verifications(userId);
CREATE INDEX IF NOT EXISTS idx_ev_expiresAt ON email_verifications(expiresAt);

-- 7. Categories (Supermarket)
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_categories_status ON categories(status);

-- 8. Products (Grocery)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  productType TEXT NOT NULL DEFAULT 'grocery' CHECK (productType IN ('grocery', 'food-corner')),
  productName TEXT NOT NULL,
  categoryId TEXT NOT NULL,
  categoryName TEXT NOT NULL DEFAULT '',
  price REAL CHECK (price IS NULL OR price >= 0),
  stockStatus TEXT NOT NULL DEFAULT 'in_stock' CHECK (stockStatus IN ('in_stock', 'out_of_stock')),
  weightUnit TEXT NOT NULL DEFAULT '',
  size TEXT NOT NULL DEFAULT '',
  colors TEXT NOT NULL DEFAULT '[]',
  imageUrl TEXT NOT NULL,
  featuredProduct INTEGER NOT NULL DEFAULT 0,
  showOnHomepage INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deleted', 'expired')),
  createdBy TEXT,
  updatedBy TEXT,
  shortDescription TEXT NOT NULL DEFAULT '',
  menuDisplayTiming TEXT NOT NULL DEFAULT '',
  specialBadge TEXT NOT NULL DEFAULT '',
  cookingStartTime TEXT NOT NULL DEFAULT '',
  cookingEndTime TEXT NOT NULL DEFAULT '',
  name TEXT,
  type TEXT CHECK (type IN ('grocery', 'food', 'food-corner') OR type IS NULL),
  image TEXT NOT NULL DEFAULT '',
  weight TEXT NOT NULL DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 0,
  isFeatured INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  displayTime TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  oldPrice REAL,
  rating REAL NOT NULL DEFAULT 4.5,
  reviews INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_type_status_cat ON products(productType, status, categoryId);
CREATE INDEX IF NOT EXISTS idx_products_featured_status ON products(featuredProduct, status);
CREATE INDEX IF NOT EXISTS idx_products_homepage_status ON products(showOnHomepage, status);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

-- 10. Offer Categories
CREATE TABLE IF NOT EXISTS offer_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  sortOrder INTEGER NOT NULL DEFAULT 0,
  createdBy TEXT,
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_offer_cats_slug ON offer_categories(slug);
CREATE INDEX IF NOT EXISTS idx_offer_cats_status ON offer_categories(status);
CREATE INDEX IF NOT EXISTS idx_offer_cats_sort ON offer_categories(sortOrder, name);

-- 11. Offers
CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  offerDepartment TEXT NOT NULL DEFAULT 'Supermarket' CHECK (offerDepartment IN ('Supermarket', 'Food Corner')),
  discountType TEXT NOT NULL DEFAULT 'percentage' CHECK (discountType IN ('percentage', 'flat', 'bogo', 'combo')),
  discountValue REAL,
  originalPrice REAL,
  offerPrice REAL,
  offerBadge TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL,
  bannerImage TEXT NOT NULL DEFAULT '',
  startDate TEXT,
  endDate TEXT,
  buttonText TEXT NOT NULL DEFAULT 'Enquiry',
  buttonLink TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deleted', 'expired')),
  sortOrder INTEGER NOT NULL DEFAULT 0,
  createdBy TEXT,
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_offers_status_cat ON offers(status, category);
CREATE INDEX IF NOT EXISTS idx_offers_status_dept ON offers(status, offerDepartment);
CREATE INDEX IF NOT EXISTS idx_offers_featured_status ON offers(featured, status);
CREATE INDEX IF NOT EXISTS idx_offers_sort ON offers(sortOrder, createdAt);

-- 12. Offer Banners
CREATE TABLE IF NOT EXISTS offer_banners (
  id TEXT PRIMARY KEY,
  heroImage TEXT NOT NULL DEFAULT '',
  heroTitle TEXT NOT NULL DEFAULT 'Exclusive Offers & Deals',
  heroSubtitle TEXT NOT NULL DEFAULT 'Save big every day',
  heroDescription TEXT NOT NULL DEFAULT 'Discover handpicked discounts across the supermarket and food corner.',
  heroButtonText TEXT NOT NULL DEFAULT 'Shop Offers',
  heroButtonLink TEXT NOT NULL DEFAULT '#offers',
  promoImage TEXT NOT NULL DEFAULT '',
  promoTitle TEXT NOT NULL DEFAULT 'Weekend Specials',
  promoSubtitle TEXT NOT NULL DEFAULT 'Limited time only',
  promoDescription TEXT NOT NULL DEFAULT '',
  promoButtonText TEXT NOT NULL DEFAULT 'Explore Now',
  promoButtonLink TEXT NOT NULL DEFAULT '#offers',
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 13. Page Banners
CREATE TABLE IF NOT EXISTS banners (
  id TEXT PRIMARY KEY,
  pageType TEXT NOT NULL CHECK (pageType IN ('home', 'products', 'foodcorner', 'faq', 'contact')),
  badgeText TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  highlightedTitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  buttonText TEXT NOT NULL DEFAULT '',
  buttonUrl TEXT NOT NULL DEFAULT '',
  backgroundImage TEXT NOT NULL,
  sideCardTitle TEXT NOT NULL DEFAULT '',
  sideCardDescription TEXT NOT NULL DEFAULT '',
  sideCardIcon TEXT NOT NULL DEFAULT '',
  overlayColor TEXT NOT NULL DEFAULT '#0f172a',
  overlayOpacity REAL NOT NULL DEFAULT 0.55,
  displayOrder INTEGER NOT NULL DEFAULT 0,
  isActive INTEGER NOT NULL DEFAULT 1,
  deletedAt TEXT,
  createdBy TEXT,
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_banners_lookup ON banners(pageType, isActive, deletedAt, displayOrder);

-- 14. Homepage Banners
CREATE TABLE IF NOT EXISTS homepage_banners (
  id TEXT PRIMARY KEY,
  headingLine1 TEXT NOT NULL,
  headingLine2 TEXT NOT NULL,
  headingLine3 TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  primaryButtonLabel TEXT NOT NULL,
  primaryButtonLink TEXT NOT NULL,
  secondaryButtonLabel TEXT NOT NULL DEFAULT 'EXPLORE FOOD CORNER',
  secondaryButtonLink TEXT NOT NULL DEFAULT '/food-corner',
  backgroundImage TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft', 'deleted')),
  showOpenTimeCard INTEGER NOT NULL DEFAULT 1,
  cardTitle TEXT NOT NULL DEFAULT 'Open Time',
  supermarketLabel TEXT NOT NULL DEFAULT 'Supermarket',
  supermarketHours TEXT NOT NULL DEFAULT '8:00 AM - 10:00 PM',
  foodCornerLabel TEXT NOT NULL DEFAULT 'Food Corner',
  foodCornerHours TEXT NOT NULL DEFAULT '6:00 PM - 10:00 PM (Weekend)',
  createdBy TEXT,
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hb_status_updated ON homepage_banners(status, updatedAt);

-- 15. Homepage About Sections
CREATE TABLE IF NOT EXISTS homepage_about_sections (
  id TEXT PRIMARY KEY,
  useAboutUsPageContent INTEGER NOT NULL DEFAULT 0,
  sectionHeading TEXT NOT NULL DEFAULT '',
  shortDescription TEXT NOT NULL DEFAULT '',
  buttonText TEXT NOT NULL DEFAULT 'Learn More',
  buttonLink TEXT NOT NULL DEFAULT '/about',
  aboutImage TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft', 'deleted')),
  createdBy TEXT,
  updatedBy TEXT,
  useAboutUsContent INTEGER NOT NULL DEFAULT 0,
  features TEXT NOT NULL DEFAULT '[]',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_has_status_updated ON homepage_about_sections(status, updatedAt);

-- 16. Home CMS
CREATE TABLE IF NOT EXISTS cms (
  id TEXT PRIMARY KEY,
  storeName TEXT NOT NULL DEFAULT 'Sai Batik',
  logo TEXT NOT NULL DEFAULT '/logo.png',
  supermarketTimings TEXT NOT NULL DEFAULT '8:00 AM - 10:00 PM',
  foodCornerTimings TEXT NOT NULL DEFAULT '11:00 AM - 11:00 PM',
  featuresSection TEXT NOT NULL DEFAULT '{}',
  aboutSection TEXT NOT NULL DEFAULT '{}',
  foodCornerPromo TEXT NOT NULL DEFAULT '{}',
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 17. About Us CMS
CREATE TABLE IF NOT EXISTS aboutus (
  id TEXT PRIMARY KEY,
  homepageShortDescription TEXT NOT NULL DEFAULT '',
  homepageAboutSection TEXT NOT NULL DEFAULT '{}',
  heroSection TEXT NOT NULL DEFAULT '{}',
  storySection TEXT NOT NULL DEFAULT '{}',
  storyTimeline TEXT NOT NULL DEFAULT '[]',
  missionVisionPromise TEXT NOT NULL DEFAULT '{}',
  mvpCards TEXT NOT NULL DEFAULT '[]',
  whatWeOffer TEXT NOT NULL DEFAULT '[]',
  statistics TEXT NOT NULL DEFAULT '[]',
  ownerDetails TEXT NOT NULL DEFAULT '{}',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 18-24. Modular About Tables
CREATE TABLE IF NOT EXISTS about_introduction (
  id TEXT PRIMARY KEY,
  badge_text TEXT NOT NULL DEFAULT '',
  main_heading TEXT NOT NULL DEFAULT '',
  highlight_heading TEXT NOT NULL DEFAULT '',
  description_1 TEXT NOT NULL DEFAULT '',
  description_2 TEXT NOT NULL DEFAULT '',
  description_3 TEXT NOT NULL DEFAULT '',
  description_4 TEXT NOT NULL DEFAULT '',
  pillar_1 TEXT NOT NULL DEFAULT '',
  pillar_2 TEXT NOT NULL DEFAULT '',
  pillar_3 TEXT NOT NULL DEFAULT '',
  pillar_4 TEXT NOT NULL DEFAULT '',
  button1_text TEXT NOT NULL DEFAULT 'Explore Products',
  button1_url TEXT NOT NULL DEFAULT '/products',
  button2_text TEXT NOT NULL DEFAULT 'Contact Us',
  button2_url TEXT NOT NULL DEFAULT '/contact',
  serving_badge_text TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS about_story (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'Our Story',
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS about_story_timeline (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'FiCalendar',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS about_values (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'FiTarget',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS about_offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS about_statistics (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  value REAL NOT NULL DEFAULT 0,
  suffix TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'FiUsers',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS about_owner (
  id TEXT PRIMARY KEY,
  owner_name TEXT NOT NULL DEFAULT '',
  designation TEXT NOT NULL DEFAULT '',
  quote TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  since_year TEXT NOT NULL DEFAULT '2022',
  experience_text TEXT NOT NULL DEFAULT '',
  badge_text TEXT NOT NULL DEFAULT 'Founder & Owner',
  profile_photo TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 25. Contact Settings CMS
CREATE TABLE IF NOT EXISTS contactsettings (
  id TEXT PRIMARY KEY,
  phoneNumber TEXT NOT NULL DEFAULT '+31659046526',
  phoneSubtext TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT 'info@winswereldwinkel.nl',
  emailSubtext TEXT NOT NULL DEFAULT 'We reply within 24 hours',
  storeName TEXT NOT NULL DEFAULT 'Sai Batik',
  address TEXT NOT NULL DEFAULT 'Amsterdam, Netherlands',
  supermarketHours TEXT NOT NULL DEFAULT '8:00 AM - 10:00 PM',
  foodCornerHours TEXT NOT NULL DEFAULT '11:00 AM - 11:00 PM',
  holidayNote TEXT NOT NULL DEFAULT 'Opens as Announced',
  heroSection TEXT NOT NULL DEFAULT '{}',
  contactFormSettings TEXT NOT NULL DEFAULT '{}',
  helpBox TEXT NOT NULL DEFAULT '{}',
  infoCard TEXT NOT NULL DEFAULT '{}',
  googleMapUrl TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 26. Footer CMS
CREATE TABLE IF NOT EXISTS footers (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL DEFAULT '{}',
  socialLinks TEXT NOT NULL DEFAULT '{}',
  socialMediaLinks TEXT NOT NULL DEFAULT '[]',
  quickLinks TEXT NOT NULL DEFAULT '[]',
  legalLinks TEXT NOT NULL DEFAULT '[]',
  businessHours TEXT NOT NULL DEFAULT '{}',
  contact TEXT NOT NULL DEFAULT '{}',
  businessHoursTitle TEXT NOT NULL DEFAULT 'BUSINESS HOURS',
  supermarketLabel TEXT NOT NULL DEFAULT 'Supermarket',
  foodCornerLabel TEXT NOT NULL DEFAULT 'Food Corner',
  contactTitle TEXT NOT NULL DEFAULT 'CONTACT',
  copyrightName TEXT NOT NULL DEFAULT 'Sai Batik',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 27. Legal Pages CMS
CREATE TABLE IF NOT EXISTS legalpages (
  id TEXT PRIMARY KEY,
  terms TEXT NOT NULL DEFAULT '{}',
  privacy TEXT NOT NULL DEFAULT '{}',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 28. Site Settings
CREATE TABLE IF NOT EXISTS sitesettings (
  id TEXT PRIMARY KEY,
  storeName TEXT NOT NULL DEFAULT 'Sai Batik',
  storeLogo TEXT NOT NULL DEFAULT '/logo.png',
  physicalAddress TEXT NOT NULL DEFAULT '',
  supermarketOpeningHours TEXT NOT NULL DEFAULT '8:00 AM - 10:00 PM',
  foodCornerOpeningHours TEXT NOT NULL DEFAULT '11:00 AM - 11:00 PM',
  whatsappNumber TEXT NOT NULL DEFAULT '',
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 29. Announcements
CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  discountPercentage REAL NOT NULL DEFAULT 0,
  bannerImage TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('active', 'inactive', 'draft', 'expired', 'deleted', 'scheduled')),
  startDate TEXT NOT NULL,
  endDate TEXT NOT NULL,
  isExpired INTEGER NOT NULL DEFAULT 0,
  createdBy TEXT,
  updatedBy TEXT,
  image TEXT NOT NULL DEFAULT '',
  offerPercentage REAL NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_announcements_status_dates ON announcements(status, startDate, endDate);
CREATE INDEX IF NOT EXISTS idx_announcements_created ON announcements(createdAt);

-- 30. FAQs
CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  displayOrder INTEGER NOT NULL DEFAULT 0,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deleted', 'expired')),
  createdBy TEXT,
  updatedBy TEXT,
  "order" INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_faqs_order ON faqs(displayOrder, createdAt);
CREATE INDEX IF NOT EXISTS idx_faqs_status ON faqs(status);

-- 31. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY,
  customerName TEXT NOT NULL,
  rating REAL NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT NOT NULL,
  avatarImage TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deleted', 'expired')),
  createdBy TEXT,
  updatedBy TEXT,
  image TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials(status);
CREATE INDEX IF NOT EXISTS idx_testimonials_created ON testimonials(createdAt);

-- 32. Customer Enquiries & Reply Logs (1-to-many)
CREATE TABLE IF NOT EXISTS customer_enquiries (
  id TEXT PRIMARY KEY,
  enquiryType TEXT NOT NULL CHECK (enquiryType IN ('contact-us', 'product-enquiry', 'food-corner-enquiry')),
  senderName TEXT NOT NULL DEFAULT 'Guest Customer',
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  productName TEXT NOT NULL DEFAULT '',
  quantityRequired TEXT NOT NULL DEFAULT '',
  attachment TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Unread', 'Read', 'Replied', 'Closed', 'deleted')),
  isRead INTEGER NOT NULL DEFAULT 0,
  adminNotes TEXT NOT NULL DEFAULT '',
  repliedAt TEXT,
  repliedBy TEXT,
  replyLogs TEXT NOT NULL DEFAULT '[]',
  source TEXT NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'whatsapp')),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ce_created ON customer_enquiries(createdAt);
CREATE INDEX IF NOT EXISTS idx_ce_status_type ON customer_enquiries(status, enquiryType, createdAt);
CREATE INDEX IF NOT EXISTS idx_ce_isRead ON customer_enquiries(isRead);

CREATE TABLE IF NOT EXISTS customer_enquiry_replies (
  id TEXT PRIMARY KEY,
  enquiryId TEXT NOT NULL REFERENCES customer_enquiries(id) ON DELETE CASCADE,
  replyMessage TEXT NOT NULL,
  repliedBy TEXT,
  repliedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cer_enquiryId ON customer_enquiry_replies(enquiryId);

-- 33. Activity Logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  managerId TEXT,
  userId TEXT,
  userRole TEXT NOT NULL DEFAULT '',
  userName TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  description TEXT NOT NULL,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_al_manager_created ON activity_logs(managerId, createdAt);
CREATE INDEX IF NOT EXISTS idx_al_module_action ON activity_logs(module, action, createdAt);

-- 37. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  userId TEXT,
  accountType TEXT NOT NULL DEFAULT 'manager' CHECK (accountType IN ('admin', 'manager')),
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  description TEXT NOT NULL,
  ipAddress TEXT NOT NULL DEFAULT '',
  browser TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL DEFAULT '',
  userAgent TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_user_created ON audit_logs(userId, createdAt);
CREATE INDEX IF NOT EXISTS idx_audit_module_action ON audit_logs(module, action, createdAt);

-- 38. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  module TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read')),
  enquiryId TEXT REFERENCES customer_enquiries(id) ON DELETE SET NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notif_mod_status ON notifications(module, status, createdAt);
`;

const ensureColumn = (db, table, column, definition) => {
  const cols = db.prepare(`PRAGMA table_info('${table}')`).all().map((c) => c.name);
  if (cols.length > 0 && !cols.includes(column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    console.log(`[SQLite] Migration added column ${table}.${column}`);
  }
};

const ensureNullableProductPrice = (db) => {
  const cols = db.prepare("PRAGMA table_info('products')").all();
  const priceCol = cols.find((c) => c.name === 'price');
  if (!priceCol || priceCol.notnull !== 1) return;

  const existing = db.prepare('SELECT * FROM products').all();
  const colNames = cols.map((c) => c.name);
  const tableMeta = db
    .prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='products'")
    .get();
  if (!tableMeta?.sql) return;

  const newDefs = tableMeta.sql
    .replace('CREATE TABLE products', 'CREATE TABLE products_new')
    .replace('CREATE TABLE IF NOT EXISTS products', 'CREATE TABLE products_new')
    .replace('price REAL NOT NULL CHECK (price >= 0)', 'price REAL CHECK (price IS NULL OR price >= 0)');

  const indexes = db
    .prepare("SELECT sql FROM sqlite_master WHERE type='index' AND tbl_name='products' AND sql IS NOT NULL")
    .all();

  db.transaction(() => {
    db.exec(newDefs);
    if (existing.length > 0) {
      const placeholders = colNames.map(() => '?').join(', ');
      const insert = db.prepare(`INSERT INTO products_new (${colNames.join(', ')}) VALUES (${placeholders})`);
      for (const row of existing) {
        insert.run(...colNames.map((k) => row[k]));
      }
    }
    db.exec('DROP TABLE products');
    db.exec('ALTER TABLE products_new RENAME TO products');
    for (const idx of indexes) {
      db.exec(idx.sql);
    }
  })();
  console.log(`[SQLite] Migration updated products.price to nullable (preserved ${existing.length} rows)`);
};

const runSchemaMigrations = (db) => {
  ensureColumn(db, 'about_owner', 'email', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'about_introduction', 'pillar_1', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'about_introduction', 'pillar_2', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'about_introduction', 'pillar_3', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'about_introduction', 'pillar_4', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'products', 'size', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'products', 'colors', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, 'sitesettings', 'whatsappNumber', "TEXT NOT NULL DEFAULT ''");
  ensureNullableProductPrice(db);
};

export const initializeSchema = (db) => {
  db.exec(SCHEMA_SQL);
  runSchemaMigrations(db);
};

export default initializeSchema;
