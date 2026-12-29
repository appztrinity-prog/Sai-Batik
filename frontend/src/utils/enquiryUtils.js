export const ENQUIRY_WHATSAPP_NUMBER = '31659046526';
export const ENQUIRY_WHATSAPP_URL = `https://wa.me/${ENQUIRY_WHATSAPP_NUMBER}`;

export const resolveWhatsAppDigits = (number) => {
  const digits = String(number || '').replace(/\D/g, '');
  return digits || ENQUIRY_WHATSAPP_NUMBER;
};

export const getWhatsAppUrl = (number) => `https://wa.me/${resolveWhatsAppDigits(number)}`;

export const GENERAL_ENQUIRY_TYPES = [
  'General Enquiry',
  'Product Enquiry',
  'Food Corner Enquiry',
  'Bulk Order Enquiry',
  'Delivery Enquiry',
  'Other',
];

export const ENQUIRY_TYPES = [
  'Product Details',
  'Product Availability',
  'Price Request',
  'Delivery Information',
  'General Enquiry',
  'Other',
];

export const buildWhatsAppEnquiryMessage = ({
  fullName,
  phone,
  productName,
  quantity,
  enquiryType,
  message,
  isFoodCorner = false,
}) => {
  if (isFoodCorner) {
    return `Hello Sai Batik,

I would like to enquire about a food corner item.

Customer Name: ${fullName}
Phone Number: ${phone}
Food Item: ${productName}

Message:
${message}

Thank you.`;
  }

  return `Hello Sai Batik,

I would like to enquire about a product.

Customer Name: ${fullName}
Phone Number: ${phone}
Product Name: ${productName}
Quantity: ${quantity || 'N/A'}

Enquiry Type: ${enquiryType}

Message:
${message}

Please provide more information regarding this product.

Thank you.`;
};

export const buildSubmissionMessage = (form, { isFoodCorner = false } = {}) => {
  if (isFoodCorner) {
    return [
      '--- Food Corner Enquiry ---',
      `Food Item: ${form.productName}`,
      '',
      'Customer Message:',
      form.message,
    ].join('\n');
  }

  const lines = [
    '--- Product Enquiry ---',
    `Product Name: ${form.productName}`,
    `Quantity Required: ${form.quantity || 'N/A'}`,
    `Enquiry Type: ${form.enquiryType}`,
    '',
    'Customer Message:',
    form.message,
  ];
  return lines.join('\n');
};

export const buildCustomerEnquiryWhatsAppMessage = (
  {
    fullName,
    phone,
    phoneNumber,
    email,
    enquiryType,
    message,
  },
  whatsappNumber
) => {
  const targetDisplay = String(whatsappNumber || '').trim() || `+${resolveWhatsAppDigits(whatsappNumber)}`;
  return `📩 Customer Enquiry

👤 Name: ${fullName}
📞 Phone: ${phoneNumber || phone}
📧 Email: ${email}

📋 Enquiry Type:
${enquiryType}

💬 Message:
${message}

Send to:
${targetDisplay}`;
};

export const openCustomerEnquiryWhatsApp = (payload, whatsappNumber) => {
  const text = buildCustomerEnquiryWhatsAppMessage(payload, whatsappNumber);
  window.open(`${getWhatsAppUrl(whatsappNumber)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};

export const openWhatsAppEnquiry = (form, options = {}) => {
  const { whatsappNumber, ...restOptions } = options;
  const text = buildWhatsAppEnquiryMessage({ ...form, ...restOptions });
  window.open(`${getWhatsAppUrl(whatsappNumber)}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
};
