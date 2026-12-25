import BaseModel from '../db/BaseModel.js';

const Category = new BaseModel({
  tableName: 'categories',
  fields: {
    slug: { type: 'string', required: [true, 'Category slug is required'], trim: true, lowercase: true },
    name: { type: 'string', required: [true, 'Category name is required'], trim: true },
    image: { type: 'string', default: '' },
    status: { type: 'string', enum: ['active', 'inactive'], default: 'active' },
  },
});

export default Category;
