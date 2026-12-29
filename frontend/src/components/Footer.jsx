import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FiMapPin, FiPhone, FiMail, FiClock } from 'react-icons/fi';
import { FaFacebook, FaInstagram, FaWhatsapp, FaTiktok, FaYoutube } from 'react-icons/fa';
import { useCMS } from '../context/CMSContext';
import categoryService from '../services/categoryService';
import { getImageUrl } from '../services/api';
import { buildStoreLogoAlt } from '../utils/seoImageAlt';
import { mergeFooterPage } from '../constants/footerPageDefaults';
import { NAV_LINKS } from '../constants/navLinks';
import { mapProductCategoriesToFooterLinks } from '../utils/footerCategories';
import { parseBusinessHours } from '../utils/formatBusinessHours';
import './Footer.css';

const Footer = () => {
  const location = useLocation();
  const { cmsData, loading, error } = useCMS();
  const [catalogCategories, setCatalogCategories] = useState([]);

  useEffect(() => {
    let mounted = true;

    const loadCategories = async () => {
      try {
        const list = await categoryService.getCategories();
        if (!mounted) return;
        setCatalogCategories(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Failed to load footer categories', err);
      }
    };

    loadCategories();
    return () => {
      mounted = false;
    };
  }, []);

  if (
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/manager') ||
    location.pathname === '/login' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/reset-password'
  ) {
    return null;
  }
  if (loading) return null;
  if (!cmsData) {
    return (
      <footer className="footer-main">
        <div className="container" style={{ padding: '24px', textAlign: 'center', color: '#F8F5EF' }}>
          {error || 'Footer content unavailable.'}
        </div>
      </footer>
    );
  }

  const footer = cmsData.footerPage || mergeFooterPage();

  const address = (cmsData.address || '').trim();
  const phone = (cmsData.contactPhone || '').trim();
  const email = (cmsData.contactEmail || '').trim();
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '';
  const emailHref = email ? `mailto:${email}` : '';
  const mapsHref = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : '';

  const quickLinks = NAV_LINKS;
  const footerCategoryLinks = mapProductCategoriesToFooterLinks(catalogCategories);
  const legalLinks = footer.legalLinks.filter((link) => link.enabled && link.label);
  const copyrightName = footer.copyrightText || cmsData.storeName || 'Sai Batik';

  return (
    <footer className="footer-main" id="footer">
      <div className="container" style={{ maxWidth: '1400px' }}>
        <div className="footer-main-grid">
          <div className="footer-main-col brand-col">
            <img
              src={getImageUrl(cmsData.logo) || '/logo.png'}
              alt={buildStoreLogoAlt()}
              className="footer-main-logo"
              width="160"
              height="54"
              loading="lazy"
              decoding="async"
              onError={(e) => { e.target.src = '/logo.png'; }}
            />
            <p className="footer-brand-desc">{cmsData.footerDescription}</p>
            <div className="social-row">
              {cmsData.socials?.facebook && (
                <a href={cmsData.socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="social-icon facebook"><FaFacebook /></a>
              )}
              {cmsData.socials?.instagram && (
                <a href={cmsData.socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="social-icon instagram"><FaInstagram /></a>
              )}
              {cmsData.socials?.whatsapp && (
                <a href={cmsData.socials.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="social-icon whatsapp"><FaWhatsapp /></a>
              )}
              {cmsData.socials?.tiktok && (
                <a href={cmsData.socials.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok" className="social-icon tiktok"><FaTiktok /></a>
              )}
              {cmsData.socials?.youtube && (
                <a href={cmsData.socials.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="social-icon youtube"><FaYoutube /></a>
              )}
            </div>
          </div>

          <div className="footer-main-col">
            <h4 className="footer-main-title">{footer.quickLinksTitle}</h4>
            <div className="footer-main-links">
              {quickLinks.map((link) => (
                <Link key={link.id} to={link.path}>{link.label}</Link>
              ))}
            </div>
          </div>

          <div className="footer-main-col">
            <h4 className="footer-main-title">{footer.categoriesTitle}</h4>
            <div className="footer-main-links">
              {footerCategoryLinks.map((link) => (
                <Link
                  key={link.id}
                  to={{ pathname: '/products', search: `?category=${encodeURIComponent(link.id)}` }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer-main-col">
            <h4 className="footer-main-title">{footer.businessHoursTitle || 'BUSINESS HOURS'}</h4>
            <div className="footer-contact-list">
              {parseBusinessHours(cmsData.supermarketTimings || '').map((entry, idx) => (
                <div key={`${entry.days}-${idx}`} className="footer-hours-group">
                  {entry.days && (
                    <p className="footer-hours-title">
                      <FiClock /> {entry.days}
                    </p>
                  )}
                  <p className="footer-hours-sub">{entry.hours}</p>
                </div>
              ))}
              {footer.sundayHours && (
                <p className="footer-hours-sub">{footer.sundayHours}</p>
              )}
            </div>
          </div>

          <div className="footer-main-col footer-contact-col">
            <h4 className="footer-main-title">{footer.contactTitle}</h4>
            <div className="footer-contact-list">
              {address && (
                <a href={mapsHref} target="_blank" rel="noreferrer" className="footer-contact-link">
                  <FiMapPin /> {address}
                </a>
              )}
              {phone && (
                <a href={phoneHref} className="footer-contact-link">
                  <FiPhone /> {phone}
                </a>
              )}
              {email && (
                <a href={emailHref} className="footer-contact-link">
                  <FiMail /> {email}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="footer-main-bottom">
          {legalLinks.length > 0 && (
            <div className="footer-legal-links">
              {legalLinks.map((link) => (
                <Link key={link.id} to={link.path} className="footer-legal-pill">
                  {link.label}
                </Link>
              ))}
            </div>
          )}
          <p className="footer-copyright">
            <span>&copy; {new Date().getFullYear()} {copyrightName}. All Rights Reserved.</span>
            <span className="footer-copyright-sep" aria-hidden="true">|</span>
            <span className="footer-developed-by">
              <span className="footer-developed-label">Developed By</span>
              {' '}
              <span className="footer-appz">
                <a
                  className="footer-developed-name"
                  href="https://appzmake.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-describedby="appz-popover"
                >
                  AppZ Makers
                </a>
                <span className="footer-appz-popover" id="appz-popover" role="tooltip">
                  <a
                    className="footer-appz-popover-link"
                    href="https://appzmake.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="/appz-makers-logo.png"
                      alt="AppZ Makers logo"
                      className="footer-appz-logo"
                      width="150"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="footer-appz-title">Developed by the AppZ Trinity Team</span>
                    <span className="footer-appz-url">https://appzmake.com</span>
                    <span className="footer-appz-note">Click here to visit our official website.</span>
                  </a>
                </span>
              </span>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
