import { DEFAULT_OG_IMAGE, SITE_NAME } from './siteConfig.js';

const page = (title, description, options = {}) => ({
  title,
  description,
  ogImage: options.ogImage || DEFAULT_OG_IMAGE,
  ogType: options.ogType || 'website',
  noindex: options.noindex || false,
  includeLocalBusiness: options.includeLocalBusiness || false,
});

export const SEO_BY_PATH = {
  '/': page(
    'Sai Batik | Sri Lankan Batik Fashion & Traditional Artistry',
    'Discover authentic Sri Lankan batik fashion and traditional artistry at Sai Batik — handcrafted batik sarees, shirts, dresses, sarongs, and artisanal textiles.',
    { includeLocalBusiness: true }
  ),
  '/products': page(
    'Collections | Sai Batik',
    'Browse handcrafted Sri Lankan batik sarees, shirts, dresses, sarongs, silk and cotton fabrics, and traditional batik artistry.'
  ),
  '/faq': page(
    'FAQ | Sai Batik',
    'Find answers to frequently asked questions about Sai Batik collections, hand-dyed batik care, sizing, orders, and services.'
  ),
  '/contact-us': page(
    'Contact Us | Sai Batik',
    'Contact Sai Batik for enquiries about Sri Lankan batik fashion, custom orders, collections, and customer support.'
  ),
  '/about-us': page(
    'About Us | Sai Batik',
    'Learn about Sai Batik — celebrating Sri Lankan batik fashion and traditional artistry through timeless hand-dyed craftsmanship.'
  ),
  '/offers': page(
    'Offers | Sai Batik',
    'Discover seasonal deals and special offers on handcrafted Sri Lankan batik fashion and textiles at Sai Batik.'
  ),
  '/terms': page(
    'Terms and Conditions | Sai Batik',
    'Read the terms and conditions for using the Sai Batik website and services.'
  ),
  '/privacy': page(
    'Privacy Policy | Sai Batik',
    'Read how Sai Batik collects, uses and protects your personal information.'
  ),
  '/login': page('Sign In | Sai Batik', 'Secure admin and manager sign in for Sai Batik.', {
    noindex: true,
  }),
  '/forgot-password': page('Forgot Password | Sai Batik', 'Reset your Sai Batik account password.', {
    noindex: true,
  }),
  '/reset-password': page('Reset Password | Sai Batik', 'Create a new password for your Sai Batik account.', {
    noindex: true,
  }),
};

const ADMIN_PREFIXES = ['/admin', '/manager'];

export const getSeoForPath = (pathname) => {
  const path = pathname.split('?')[0].replace(/\/$/, '') || '/';
  const normalized =
    path === '/contact' ? '/contact-us' : path === '/about' ? '/about-us' : path;

  if (ADMIN_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
    return page(`${SITE_NAME} Dashboard`, 'Admin dashboard access.', { noindex: true });
  }

  return SEO_BY_PATH[normalized] || null;
};
