import BaseModel from '../db/BaseModel.js';

const STATUS_TYPES = ['active', 'inactive', 'draft', 'deleted'];

const HomepageAboutSection = new BaseModel({
  tableName: 'homepage_about_sections',
  fields: {
    useAboutUsPageContent: { type: 'boolean', default: false },
    sectionHeading: { type: 'string', trim: true, default: '' },
    shortDescription: { type: 'string', trim: true, default: '' },
    buttonText: { type: 'string', trim: true, default: 'Learn More' },
    buttonLink: { type: 'string', trim: true, default: '/about' },
    aboutImage: { type: 'string', trim: true, default: '' },
    status: { type: 'string', enum: STATUS_TYPES, default: 'active' },
    createdBy: { type: 'string', default: null },
    updatedBy: { type: 'string', default: null },
    useAboutUsContent: { type: 'boolean', default: false },
    features: { type: 'json', default: () => [] },
  },
  preSave(doc) {
    if (doc.useAboutUsPageContent === undefined && doc.useAboutUsContent !== undefined) {
      doc.useAboutUsPageContent = doc.useAboutUsContent;
    }
    doc.useAboutUsContent = Boolean(doc.useAboutUsPageContent);

    if (doc.status === 'Active') doc.status = 'active';
    if (doc.status === 'Inactive') doc.status = 'inactive';
  },
});

export const getDefaultHomepageAbout = () => ({
  useAboutUsPageContent: false,
  sectionHeading: 'About Sai Batik',
  shortDescription:
    'Founded in July 2022, Sai Batik celebrates Sri Lankan batik fashion and traditional artistry — bringing handcrafted, wax-resist dyed sarees, apparel, and heritage textiles to every wardrobe.',
  buttonText: 'Learn More',
  buttonLink: '/about',
  aboutImage: '',
  status: 'active',
});

export { STATUS_TYPES };
export default HomepageAboutSection;
