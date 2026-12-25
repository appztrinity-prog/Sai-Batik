import BaseModel from '../db/BaseModel.js';

const syncLegacyFields = (doc) => {
  if (doc.productName) doc.name = doc.productName;
  else if (doc.name) doc.productName = doc.name;

  if (doc.productType === 'food-corner') doc.type = 'food';
  else if (doc.productType === 'grocery') doc.type = 'grocery';
  else if (doc.type === 'food') doc.productType = 'food-corner';
  else if (doc.type === 'grocery') doc.productType = 'grocery';

  if (doc.imageUrl) doc.image = doc.imageUrl;
  else if (doc.image) doc.imageUrl = doc.image;

  if (doc.size) doc.weightUnit = doc.size;
  else if (doc.weightUnit) doc.size = doc.weightUnit;
  if (doc.weightUnit) doc.weight = doc.weightUnit;
  else if (doc.weight) {
    doc.weightUnit = doc.weight;
    if (!doc.size) doc.size = doc.weight;
  }

  if (Array.isArray(doc.colors) && doc.colors.length > 0 && !doc.imageUrl) {
    doc.imageUrl = doc.colors[0].imageUrl || '';
  }

  const featured = Boolean(doc.showOnHomepage ?? doc.featuredProduct ?? doc.isFeatured);
  doc.showOnHomepage = featured;
  doc.isFeatured = featured;
  doc.featuredProduct = featured;

  if (doc.stockStatus === 'in_stock') doc.stock = Math.max(doc.stock || 0, 1);
  if (doc.stockStatus === 'out_of_stock') doc.stock = 0;
  if (doc.stock > 0 && !doc.stockStatus) doc.stockStatus = 'in_stock';
  if (doc.stock === 0 && !doc.stockStatus) doc.stockStatus = 'out_of_stock';

  if (doc.shortDescription) doc.description = doc.shortDescription;
  else if (doc.description) doc.shortDescription = doc.description;

  if (doc.menuDisplayTiming) doc.displayTime = doc.menuDisplayTiming;
  else if (doc.displayTime) doc.menuDisplayTiming = doc.displayTime;

  if (doc.specialBadge) doc.badge = doc.specialBadge;
  else if (doc.badge) doc.specialBadge = doc.badge;
};

const syncLegacyUpdate = (update) => {
  if (update.productName !== undefined) update.name = update.productName;
  else if (update.name !== undefined) update.productName = update.name;

  if (update.productType === 'food-corner') update.type = 'food';
  else if (update.productType === 'grocery') update.type = 'grocery';
  else if (update.type === 'food') update.productType = 'food-corner';
  else if (update.type === 'grocery') update.productType = 'grocery';

  if (update.imageUrl !== undefined) update.image = update.imageUrl;
  else if (update.image !== undefined) update.imageUrl = update.image;

  if (update.size !== undefined) {
    update.weightUnit = update.size;
    update.weight = update.size;
  } else if (update.weightUnit !== undefined) {
    update.weight = update.weightUnit;
    update.size = update.weightUnit;
  } else if (update.weight !== undefined) {
    update.weightUnit = update.weight;
    update.size = update.weight;
  }

  if (
    update.showOnHomepage !== undefined ||
    update.featuredProduct !== undefined ||
    update.isFeatured !== undefined
  ) {
    const featured = Boolean(
      update.showOnHomepage ?? update.featuredProduct ?? update.isFeatured
    );
    update.showOnHomepage = featured;
    update.isFeatured = featured;
    update.featuredProduct = featured;
  }

  if (update.stockStatus === 'in_stock') update.stock = 1;
  if (update.stockStatus === 'out_of_stock') update.stock = 0;
  if (update.stock !== undefined) {
    const numStock = Number(update.stock);
    if (numStock > 0) update.stockStatus = 'in_stock';
    if (numStock === 0) update.stockStatus = 'out_of_stock';
  }

  if (update.shortDescription !== undefined) update.description = update.shortDescription;
  else if (update.description !== undefined) update.shortDescription = update.description;

  if (update.menuDisplayTiming !== undefined) update.displayTime = update.menuDisplayTiming;
  else if (update.displayTime !== undefined) update.menuDisplayTiming = update.displayTime;

  if (update.specialBadge !== undefined) update.badge = update.specialBadge;
  else if (update.badge !== undefined) update.specialBadge = update.badge;
};

const Product = new BaseModel({
  tableName: 'products',
  fields: {
    productType: { type: 'string', enum: ['grocery', 'food-corner'], default: 'grocery' },
    productName: { type: 'string', required: [true, 'Product name is required'], trim: true },
    categoryId: { type: 'string', required: [true, 'Category is required'] },
    categoryName: { type: 'string', trim: true, default: '' },
    price: { type: 'number', default: null },
    stockStatus: { type: 'string', enum: ['in_stock', 'out_of_stock'], default: 'in_stock' },
    weightUnit: { type: 'string', trim: true, default: '' },
    size: { type: 'string', trim: true, default: '' },
    colors: { type: 'json', default: () => [] },
    imageUrl: { type: 'string', required: [true, 'Product image is required'], trim: true },
    featuredProduct: { type: 'boolean', default: false },
    showOnHomepage: { type: 'boolean', default: false },
    status: { type: 'string', enum: ['active', 'inactive', 'deleted'], default: 'active' },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
    shortDescription: { type: 'string', trim: true, default: '' },
    menuDisplayTiming: { type: 'string', trim: true, default: '' },
    specialBadge: { type: 'string', trim: true, default: '' },
    cookingStartTime: { type: 'string', trim: true, default: '' },
    cookingEndTime: { type: 'string', trim: true, default: '' },
    name: { type: 'string', trim: true, default: null },
    type: { type: 'string', default: null },
    image: { type: 'string', default: '' },
    weight: { type: 'string', trim: true, default: '' },
    stock: { type: 'number', default: 0 },
    isFeatured: { type: 'boolean', default: false },
    description: { type: 'string', trim: true, default: '' },
    displayTime: { type: 'string', trim: true, default: '' },
    badge: { type: 'string', trim: true, default: '' },
    oldPrice: { type: 'number', default: null },
    rating: { type: 'number', default: 4.5 },
    reviews: { type: 'number', default: 0 },
  },
  preSave(doc) {
    syncLegacyFields(doc);
  },
  preUpdate(update) {
    syncLegacyUpdate(update);
  },
});

export default Product;
