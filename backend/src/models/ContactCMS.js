import BaseModel from '../db/BaseModel.js';

export const getDefaultContactCMS = () => ({
  phoneNumber: '+31659046526',
  phoneSubtext: '',
  email: 'info@winswereldwinkel.nl',
  emailSubtext: 'We reply within 24 hours',
  storeName: 'Sai Batik',
  address: 'Amsterdam, Netherlands',
  supermarketHours: '8:00 AM - 10:00 PM',
  foodCornerHours: '11:00 AM - 11:00 PM',
  holidayNote: 'Opens as Announced',
  heroSection: {
    heroBadge: 'GET IN TOUCH',
    heroTitle: 'CONTACT US',
    heroSubtitle: "We're here to help. Reach out to us anytime.",
    heroFeature1: 'Quick Support',
    heroFeature2: 'Fast Response',
    heroFeature3: 'We Care',
  },
  contactFormSettings: {
    formTitle: 'SEND US A MESSAGE',
    formSubtitle: 'Fill in the form below and we will get back to you.',
    submitButtonText: 'SEND MESSAGE',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    emailLabel: 'Email Address',
    emailPlaceholder: 'Enter your email address',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'Enter your phone number',
    subjectLabel: 'Subject',
    subjectPlaceholder: 'Enter the subject',
    messageLabel: 'Message',
    messagePlaceholder: 'Write your message here...',
    privacyNote: 'Your information is safe with us. We never share your details.',
  },
  helpBox: {
    helpBoxTitle: 'Need help?',
    helpBoxSubtitle: 'Call us anytime',
  },
  infoCard: {
    infoCardTitle: 'Contact Information',
    infoCardSubtitle: 'Find our phone, email, location, and opening hours below.',
  },
  googleMapUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2436.4673891781285!2d4.8951679!3d52.3702157!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c609c0c20c4333%3A0x8bb8f01c23f2f0!2sAmsterdam%2C%20Netherlands!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus',
});

const ContactCMS = new BaseModel({
  tableName: 'contactsettings',
  fields: {
    phoneNumber: { type: 'string', default: '+31659046526', trim: true },
    phoneSubtext: { type: 'string', default: '', trim: true },
    email: { type: 'string', default: 'info@winswereldwinkel.nl', trim: true },
    emailSubtext: { type: 'string', default: 'We reply within 24 hours', trim: true },
    storeName: { type: 'string', default: 'Sai Batik', trim: true },
    address: { type: 'string', default: 'Amsterdam, Netherlands', trim: true },
    supermarketHours: { type: 'string', default: '8:00 AM - 10:00 PM', trim: true },
    foodCornerHours: { type: 'string', default: '11:00 AM - 11:00 PM', trim: true },
    holidayNote: { type: 'string', default: 'Opens as Announced', trim: true },
    heroSection: { type: 'json', default: () => getDefaultContactCMS().heroSection },
    contactFormSettings: { type: 'json', default: () => getDefaultContactCMS().contactFormSettings },
    helpBox: { type: 'json', default: () => getDefaultContactCMS().helpBox },
    infoCard: { type: 'json', default: () => getDefaultContactCMS().infoCard },
    googleMapUrl: { type: 'string', default: getDefaultContactCMS().googleMapUrl },
  },
});

export default ContactCMS;
