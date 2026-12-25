/**
 * Strip HTML tags and trim user-provided text fields.
 */
export const sanitizeText = (value) => {
  if (value === undefined || value === null) return '';
  return String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/data:/gi, '')
    .trim();
};

export const sanitizeContactMessage = ({ name, email, phone, subject, message }) => ({
  name: sanitizeText(name),
  email: sanitizeText(email).toLowerCase(),
  phone: sanitizeText(phone),
  subject: sanitizeText(subject),
  message: sanitizeText(message),
});

export const sanitizeEnquiryInput = (body = {}) => ({
  senderName: sanitizeText(body.senderName || body.fullName || body.name),
  email: sanitizeText(body.email).toLowerCase(),
  phone: sanitizeText(body.phone || body.phoneNumber),
  subject: sanitizeText(body.subject || body.enquiryType),
  message: sanitizeText(body.message),
  productName: sanitizeText(body.productName),
  quantityRequired: sanitizeText(body.quantityRequired || body.quantity),
  attachment: sanitizeText(body.attachment),
  adminNotes: sanitizeText(body.adminNotes),
  source: ['website', 'whatsapp'].includes(String(body.source || '').toLowerCase())
    ? String(body.source).toLowerCase()
    : 'website',
});

export default { sanitizeText, sanitizeContactMessage, sanitizeEnquiryInput };
