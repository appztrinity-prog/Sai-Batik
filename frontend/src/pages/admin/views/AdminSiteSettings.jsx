import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCMS } from '../../../context/CMSContext';
import { useToast } from '../../../context/ToastContext';
import { getImageUrl } from '../../../services/api';
import { emptyContactPageForm, mergeContactPage } from '../../../constants/contactPageDefaults';
import { emptyFooterPageForm, mergeFooterPage, SOCIAL_PLATFORM_OPTIONS } from '../../../constants/footerPageDefaults';
import contactSettingsService from '../../../services/contactSettingsService';
import siteSettingsService from '../../../services/siteSettingsService';
import footerService from '../../../services/footerService';
import categoryService from '../../../services/categoryService';
import { mapProductCategoriesToFooterLinks } from '../../../utils/footerCategories';
import { FaUpload, FaPlus, FaTrash, FaFacebook, FaInstagram, FaWhatsapp, FaTiktok, FaYoutube } from 'react-icons/fa';
import { FiMapPin, FiPhone, FiMail, FiClock } from 'react-icons/fi';
import { CMS_IMAGE_ACCEPT, rejectInvalidCmsImageFile } from '../../../utils/imageUploadValidation';
import { parseBusinessHours } from '../../../utils/formatBusinessHours';

const splitWeekdayWeekendHours = (raw) => {
  const parsed = parseBusinessHours(raw);
  if (!parsed.length) return { weekday: '', weekend: '' };
  const weekdayEntry = parsed.find((p) => /weekday|mon/i.test(p.days)) || parsed[0];
  const weekendEntry = parsed.find((p) => /weekend|sun|sat/i.test(p.days) && p !== weekdayEntry) || parsed[1];
  return {
    weekday: weekdayEntry?.hours || '',
    weekend: weekendEntry?.hours || '',
  };
};

const combineWeekdayWeekendHours = (weekday, weekend) => {
  const parts = [];
  if (String(weekday || '').trim()) parts.push(`Weekday (${String(weekday).trim()})`);
  if (String(weekend || '').trim()) parts.push(`Weekend (${String(weekend).trim()})`);
  return parts.join('\n');
};

const buildFormState = (cmsData) => ({
  storeName: cmsData?.storeName || '',
  logo: cmsData?.logo || '',
  contactEmail: cmsData?.contactEmail || '',
  contactPhone: cmsData?.contactPhone || '',
  whatsappNumber: cmsData?.whatsappNumber || '',
  address: cmsData?.address || '',
  footerDescription: cmsData?.footerDescription || '',
  supermarketTimings: cmsData?.supermarketTimings || '',
  foodCornerTimings: cmsData?.foodCornerTimings || '',
  contactPage: mergeContactPage(cmsData?.contactPage),
  footerPage: mergeFooterPage(cmsData?.footerPage),
});

const SOCIAL_PREVIEW_ICONS = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  whatsapp: FaWhatsapp,
  tiktok: FaTiktok,
  youtube: FaYoutube,
};

const SOCIAL_PREVIEW_CLASSES = {
  facebook: 'fb',
  instagram: 'ig',
  whatsapp: 'wa',
  tiktok: 'tt',
  youtube: 'yt',
};

const FooterLinkRow = ({ link, onChange, onRemove, showEnabled = true }) => (
  <div className="footer-link-row">
    <div className="admin-form-group" style={{ marginBottom: 0 }}>
      <label>Label</label>
      <input
        type="text"
        value={link.label}
        onChange={(e) => onChange('label', e.target.value)}
        placeholder="Link text"
      />
    </div>
    <div className="admin-form-group" style={{ marginBottom: 0 }}>
      <label>Path / URL</label>
      <input
        type="text"
        value={link.path}
        onChange={(e) => onChange('path', e.target.value)}
        placeholder="/products or https://..."
      />
    </div>
    {showEnabled && (
      <label className="footer-link-toggle">
        <input
          type="checkbox"
          checked={link.enabled !== false}
          onChange={(e) => onChange('enabled', e.target.checked)}
        />
        Show
      </label>
    )}
    <button type="button" className="footer-link-remove" onClick={onRemove} aria-label="Remove link">
      <FaTrash />
    </button>
  </div>
);

const SocialLinkRow = ({ link, onChange, onRemove }) => (
  <div className="footer-link-row footer-social-link-row">
    <div className="admin-form-group" style={{ marginBottom: 0 }}>
      <label>Platform</label>
      <select
        value={link.platform}
        onChange={(e) => onChange('platform', e.target.value)}
      >
        {SOCIAL_PLATFORM_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
    <div className="admin-form-group" style={{ marginBottom: 0 }}>
      <label>Profile URL</label>
      <input
        type="url"
        value={link.url}
        onChange={(e) => onChange('url', e.target.value)}
        placeholder="https://facebook.com/yourpage"
      />
    </div>
    <label className="footer-link-toggle">
      <input
        type="checkbox"
        checked={link.enabled !== false}
        onChange={(e) => onChange('enabled', e.target.checked)}
      />
      Show
    </label>
    <button type="button" className="footer-link-remove" onClick={onRemove} aria-label="Remove social link">
      <FaTrash />
    </button>
  </div>
);

const FooterPreview = ({ formData }) => {
  const footer = formData.footerPage;
  const quickLinks = footer.quickLinks.filter((l) => l.enabled && l.label);
  const [categoryLinks, setCategoryLinks] = useState([]);
  const legalLinks = footer.legalLinks.filter((l) => l.enabled && l.label);
  const socialLinks = (footer.socialLinks || []).filter((l) => l.enabled && l.url);

  useEffect(() => {
    let mounted = true;

    categoryService
      .getCategories({ admin: true })
      .then((list) => {
        if (!mounted) return;
        setCategoryLinks(mapProductCategoriesToFooterLinks(list));
      })
      .catch(() => {
        if (mounted) setCategoryLinks([]);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="footer-admin-preview">
      <p className="footer-admin-preview-label">Live Preview</p>
      <div className="footer-admin-preview-inner">
        <div className="footer-admin-preview-grid">
          <div className="footer-admin-preview-col brand">
            <img src={getImageUrl(formData.logo) || '/logo.png'} alt="Logo" className="footer-admin-preview-logo" />
            <p>{formData.footerDescription || 'Footer description...'}</p>
            {socialLinks.length > 0 && (
              <div className="footer-admin-preview-socials">
                {socialLinks.map((link) => {
                  const Icon = SOCIAL_PREVIEW_ICONS[link.platform];
                  if (!Icon) return null;
                  return (
                    <span key={link.id} className={SOCIAL_PREVIEW_CLASSES[link.platform] || link.platform} title={link.platform}>
                      <Icon />
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          <div className="footer-admin-preview-col">
            <h5>{footer.quickLinksTitle}</h5>
            <ul>{quickLinks.map((l) => <li key={l.id}>{l.label}</li>)}</ul>
          </div>
          <div className="footer-admin-preview-col">
            <h5>{footer.categoriesTitle}</h5>
            <ul>{categoryLinks.map((l) => <li key={l.id}>{l.label}</li>)}</ul>
          </div>
          <div className="footer-admin-preview-col">
            <h5>{footer.businessHoursTitle}</h5>
            <p><FiClock /> {footer.supermarketLabel}</p>
            <small>{formData.supermarketTimings}</small>
            {footer.sundayHours && <small>{footer.sundayHours}</small>}
          </div>
          <div className="footer-admin-preview-col">
            <h5>{footer.contactTitle}</h5>
            <p><FiMapPin /> {formData.address}</p>
            <p><FiPhone /> {formData.contactPhone}</p>
            <p><FiMail /> {formData.contactEmail}</p>
          </div>
        </div>
        <div className="footer-admin-preview-bottom">
          <div>{legalLinks.map((l) => <span key={l.id}>{l.label}</span>)}</div>
          <p>&copy; {new Date().getFullYear()} {footer.copyrightText || formData.storeName}. All Rights Reserved.</p>
        </div>
      </div>
    </div>
  );
};

export const AdminSiteSettings = () => {
  const { cmsData, updateFooterData, refreshCMS, loading } = useCMS();
  const { addToast } = useToast();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    ...buildFormState(null),
    contactPage: emptyContactPageForm(),
    footerPage: emptyFooterPageForm(),
  });

  const allowedTabs = ['general', 'contact', 'footer'];

  useEffect(() => {
    const tab = location.state?.settingsTab;
    if (tab && allowedTabs.includes(tab)) {
      setActiveTab(tab);
    }
  }, [location.state?.settingsTab]);

  useEffect(() => {
    let isMounted = true;
    const initForm = async () => {
      await Promise.resolve();
      if (!isMounted) return;

      const base = buildFormState(cmsData);
      let next = { ...base };

      try {
        const siteSettings = await siteSettingsService.getSiteSettings();
        if (siteSettings && isMounted) {
          next = {
            ...next,
            storeName: siteSettings.storeName || next.storeName,
            logo: siteSettings.storeLogo || next.logo,
            address: siteSettings.physicalAddress || next.address,
            supermarketTimings: siteSettings.supermarketOpeningHours ?? next.supermarketTimings,
            foodCornerTimings: siteSettings.foodCornerOpeningHours ?? next.foodCornerTimings,
            whatsappNumber: siteSettings.whatsappNumber ?? next.whatsappNumber,
          };
        }
      } catch (err) {
        console.warn('Site settings API unavailable, using CMS fallback.', err);
      }

      try {
        const contactSettings = await contactSettingsService.getContactSettings();
        if (contactSettings && isMounted) {
          next = {
            ...next,
            contactPhone: contactSettings.contactPhone || next.contactPhone,
            contactEmail: contactSettings.contactEmail || next.contactEmail,
            contactPage: mergeContactPage({
              ...next.contactPage,
              ...contactSettings.contactPage,
            }),
          };
        }
      } catch (err) {
        console.warn('Contact settings API unavailable, using CMS fallback.', err);
      }

      try {
        const footerData = await footerService.getFooterSettings();
        if (footerData && isMounted) {
          next = {
            ...next,
            footerDescription: footerData.footerDescription || next.footerDescription,
            footerPage: mergeFooterPage({
              ...next.footerPage,
              ...footerData.footerPage,
            }),
          };
        }
      } catch (err) {
        console.warn('Footer settings API unavailable, using CMS fallback.', err);
      }

      if (isMounted) {
        setFormData(next);
      }
    };
    initForm();
    return () => { isMounted = false; };
  }, [cmsData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (rejectInvalidCmsImageFile(file, (msg) => addToast(msg, 'error'), e.target)) return;

    if (file.size > 3 * 1024 * 1024) {
        addToast('File too large. Max size is 3MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, logo: reader.result }));
        addToast('Logo loaded. Save settings to apply.', 'info');
      };
      reader.readAsDataURL(file);
  };

  const updateContactPage = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      contactPage: { ...prev.contactPage, [field]: value },
    }));
  };

  const updateFooterPage = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      footerPage: { ...prev.footerPage, [field]: value },
    }));
  };

  const updateFooterLinks = (listKey, index, field, value) => {
    setFormData((prev) => {
      const links = [...prev.footerPage[listKey]];
      links[index] = { ...links[index], [field]: value };
      return { ...prev, footerPage: { ...prev.footerPage, [listKey]: links } };
    });
  };

  const addFooterLink = (listKey) => {
    setFormData((prev) => ({
      ...prev,
      footerPage: {
        ...prev.footerPage,
        [listKey]: [
          ...prev.footerPage[listKey],
          { id: `${listKey}-${Date.now()}`, label: '', path: '/', enabled: true },
        ],
      },
    }));
  };

  const removeFooterLink = (listKey, index) => {
    setFormData((prev) => ({
      ...prev,
      footerPage: {
        ...prev.footerPage,
        [listKey]: prev.footerPage[listKey].filter((_, i) => i !== index),
      },
    }));
  };

  const updateSocialLinks = (index, field, value) => {
    setFormData((prev) => {
      const links = [...(prev.footerPage.socialLinks || [])];
      links[index] = { ...links[index], [field]: value };
      return { ...prev, footerPage: { ...prev.footerPage, socialLinks: links } };
    });
  };

  const addSocialLink = () => {
    setFormData((prev) => ({
      ...prev,
      footerPage: {
        ...prev.footerPage,
        socialLinks: [
          ...(prev.footerPage.socialLinks || []),
          { id: `sm-${Date.now()}`, platform: 'facebook', url: '', enabled: true },
        ],
      },
    }));
  };

  const removeSocialLink = (index) => {
    setFormData((prev) => ({
      ...prev,
      footerPage: {
        ...prev.footerPage,
        socialLinks: (prev.footerPage.socialLinks || []).filter((_, i) => i !== index),
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (activeTab === 'contact') {
        const updated = await contactSettingsService.updateContactSettings(formData);
        await refreshCMS();
        setFormData((prev) => ({
          ...prev,
          contactPhone: updated.contactPhone,
          contactEmail: updated.contactEmail,
          storeName: updated.storeName,
          address: updated.address,
          supermarketTimings: updated.supermarketTimings,
          foodCornerTimings: updated.foodCornerTimings,
          contactPage: mergeContactPage(updated.contactPage),
        }));
        addToast('Contact settings updated successfully!', 'success');
      } else if (activeTab === 'footer') {
        await updateFooterData(formData);
        await refreshCMS();
        addToast('Footer settings updated successfully!', 'success');
      } else if (activeTab === 'general') {
        await siteSettingsService.updateSiteSettings(formData);
        await refreshCMS();
        const refreshed = await siteSettingsService.getSiteSettings();
        setFormData((prev) => ({
          ...prev,
          storeName: refreshed.storeName || prev.storeName,
          logo: refreshed.storeLogo || prev.logo,
          address: refreshed.physicalAddress || prev.address,
          supermarketTimings: refreshed.supermarketOpeningHours ?? prev.supermarketTimings,
          foodCornerTimings: refreshed.foodCornerOpeningHours ?? prev.foodCornerTimings,
          whatsappNumber: refreshed.whatsappNumber ?? prev.whatsappNumber,
          footerPage: {
            ...prev.footerPage,
            socialLinks: (prev.footerPage.socialLinks || []).map((link) => {
              if (String(link.platform || '').toLowerCase() !== 'whatsapp') return link;
              const digits = String(refreshed.whatsappNumber || '').replace(/\D/g, '');
              return { ...link, url: digits ? `https://wa.me/${digits}` : '' };
            }),
          },
        }));
        addToast('Settings updated successfully', 'success');
      }
    } catch (err) {
      console.error('Failed to update settings', err);
      addToast(err.message || 'Failed to update settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-loading-skeleton" style={{ background: 'white', padding: '40px', borderRadius: '16px', animation: 'pulse 1.5s infinite ease-in-out' }}>
        <div style={{ height: '30px', width: '200px', background: '#F8F5EF', marginBottom: '20px' }}></div>
        <div style={{ height: '200px', background: '#F8F5EF' }}></div>
      </div>
    );
  }

  return (
    <div className="settings-tabs-container">
      {/* Sidebar Tabs list */}
      <div className="settings-tabs-list">
        <button 
          className={`settings-tab-btn ${activeTab === 'general' ? 'active' : ''}`}
          onClick={() => setActiveTab('general')}
        >
          General Settings
        </button>
        <button 
          className={`settings-tab-btn ${activeTab === 'contact' ? 'active' : ''}`}
          onClick={() => setActiveTab('contact')}
        >
          Contact Us Settings
        </button>
        <button 
          className={`settings-tab-btn ${activeTab === 'footer' ? 'active' : ''}`}
          onClick={() => setActiveTab('footer')}
        >
          Footer Details
        </button>
      </div>

      {/* Forms content side */}
      <div className="settings-form-content">
        <form onSubmit={handleSubmit}>
          {activeTab === 'general' && (
            <div>
              <h3>General Settings</h3>
              <div className="admin-form-group">
                <label>Store Name</label>
                <input 
                  type="text" 
                  name="storeName" 
                  value={formData.storeName} 
                  onChange={handleChange} 
                  placeholder="e.g. Sai Batik" 
                  required 
                />
              </div>
              <div className="admin-form-group">
                <label>Store Logo</label>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {formData.logo && (
                    <img 
                      src={getImageUrl(formData.logo)} 
                      alt="Logo preview" 
                      style={{ height: '80px', width: 'auto', border: '1px solid #F8F5EF', borderRadius: '8px', padding: '6px', background: 'white' }} 
                    />
                  )}
                  <div className="image-upload-zone" style={{ flex: 1, padding: '16px' }}>
                    <input 
                      type="file" 
                      accept={CMS_IMAGE_ACCEPT} 
                      id="logo-file" 
                      onChange={handleLogoUpload} 
                      style={{ display: 'none' }} 
                    />
                    <label htmlFor="logo-file" style={{ cursor: 'pointer', margin: 0 }}>
                      <FaUpload className="upload-icon" style={{ fontSize: '1.5rem', marginBottom: '4px' }} />
                      <p style={{ fontSize: '0.8rem', color: '#302521' }}>Select store logo image (Max 3MB)</p>
                    </label>
                  </div>
                </div>
              </div>
              <div className="admin-form-group">
                <label>Physical Address</label>
                <textarea 
                  name="address" 
                  value={formData.address} 
                  onChange={handleChange} 
                  rows="3" 
                  placeholder="Amsterdam, Netherlands"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Business Hours</label>
                <div className="row-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ fontSize: '0.85rem', marginBottom: '4px', display: 'block' }}>Weekday</label>
                    <input
                      type="text"
                      value={splitWeekdayWeekendHours(formData.supermarketTimings).weekday}
                      onChange={(e) => {
                        const { weekend } = splitWeekdayWeekendHours(formData.supermarketTimings);
                        setFormData((prev) => ({
                          ...prev,
                          supermarketTimings: combineWeekdayWeekendHours(e.target.value, weekend),
                        }));
                      }}
                      placeholder="e.g. 9:00 AM - 9:00 PM"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.85rem', marginBottom: '4px', display: 'block' }}>Weekend</label>
                    <input
                      type="text"
                      value={splitWeekdayWeekendHours(formData.supermarketTimings).weekend}
                      onChange={(e) => {
                        const { weekday } = splitWeekdayWeekendHours(formData.supermarketTimings);
                        setFormData((prev) => ({
                          ...prev,
                          supermarketTimings: combineWeekdayWeekendHours(weekday, e.target.value),
                        }));
                      }}
                      placeholder="e.g. 12:00 PM - 7:00 PM"
                    />
                  </div>
                </div>
                <p className="admin-field-hint">
                  Shared across the Home page hero, Contact Us page, and Footer.
                </p>
              </div>
              <div className="admin-form-group">
                <label>WhatsApp Number (for Enquiries)</label>
                <input
                  type="tel"
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleChange}
                  placeholder="+94771234567"
                />
                <p className="admin-field-hint">
                  Include country code (e.g. +94771234567). Used for all product, offer, and general WhatsApp enquiries.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="about-settings-sections">
              <h3>Contact Us Page Settings</h3>
              <p style={{ color: '#302521', fontSize: '0.9rem', marginBottom: '24px' }}>
                Manage contact information and the message form shown on the Contact page.
              </p>

              <div className="settings-subsection">
                <h4>1. Contact Information</h4>
                <div className="admin-form-group row-split">
                  <div>
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleChange}
                      placeholder="+31659046526, +310644234955"
                      required
                    />
                    <p className="admin-field-hint">Separate multiple numbers with commas or new lines for the help box.</p>
                  </div>
                  <div>
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="contactEmail"
                      value={formData.contactEmail}
                      onChange={handleChange}
                      placeholder="info@winswereldwinkel.nl"
                      required
                    />
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Email Subtext</label>
                  <input
                    type="text"
                    value={formData.contactPage.emailNote}
                    onChange={(e) => updateContactPage('emailNote', e.target.value)}
                    placeholder="We reply within 24 hours"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Store Name (Location Line 1)</label>
                  <input
                    type="text"
                    name="storeName"
                    value={formData.storeName}
                    onChange={handleChange}
                    placeholder="Sai Batik"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label>Store Address (Location Line 2)</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Amsterdam, Netherlands"
                    required
                  />
                </div>
                <div className="admin-form-group">
                  <label>Holiday Hours Note</label>
                  <input
                    type="text"
                    value={formData.contactPage.holidayHours}
                    onChange={(e) => updateContactPage('holidayHours', e.target.value)}
                    placeholder="Opens as Announced"
                  />
                </div>
              </div>

              <div className="settings-subsection">
                <h4>2. Map Location</h4>
                <div className="admin-form-group">
                  <label>Google Maps Embed</label>
                  <textarea
                    value={formData.contactPage.mapEmbedUrl}
                    onChange={(e) => updateContactPage('mapEmbedUrl', e.target.value)}
                    rows="3"
                    placeholder='Paste the full <iframe ...> embed code OR just the embed URL'
                  />
                  <p className="admin-field-hint">
                    In Google Maps, open Share &rarr; Embed a map &rarr; Copy HTML, then paste it here.
                    You can paste the whole &lt;iframe&gt; code or just the URL &mdash; we&apos;ll handle the rest.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'footer' && (
            <div className="footer-settings-sections">
              <h3>Footer Details</h3>
              <p style={{ color: '#302521', fontSize: '0.9rem', marginBottom: '20px' }}>
                Manage every section of the site footer — brand, links, hours, contact, and legal links.
              </p>

              <div className="settings-subsection">
                <h4>1. Brand &amp; About</h4>
                <div className="admin-form-group">
                  <label>Store Logo</label>
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {formData.logo && (
                      <img
                        src={getImageUrl(formData.logo)}
                        alt="Logo preview"
                        style={{ height: '80px', width: 'auto', border: '1px solid #F8F5EF', borderRadius: '8px', padding: '6px', background: 'white' }}
                      />
                    )}
                    <div className="image-upload-zone" style={{ flex: 1, minWidth: '200px', padding: '16px' }}>
                      <input type="file" accept={CMS_IMAGE_ACCEPT} id="footer-logo-file" onChange={handleLogoUpload} style={{ display: 'none' }} />
                      <label htmlFor="footer-logo-file" style={{ cursor: 'pointer', margin: 0 }}>
                        <FaUpload className="upload-icon" style={{ fontSize: '1.5rem', marginBottom: '4px' }} />
                        <p style={{ fontSize: '0.8rem', color: '#302521' }}>Upload footer logo (Max 3MB)</p>
                      </label>
                    </div>
                  </div>
                </div>
                <div className="admin-form-group">
                  <label>Footer Description</label>
                  <textarea
                    name="footerDescription"
                    value={formData.footerDescription}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Your premium destination for high-quality groceries..."
                    required
                  />
                </div>
              </div>

              <div className="settings-subsection">
                <div className="footer-section-header">
                  <h4>2. Social Media Links</h4>
                  <button type="button" className="action-btn-secondary" onClick={addSocialLink}>
                    <FaPlus /> Add Social Link
                  </button>
                </div>
                <p className="admin-field-hint" style={{ marginBottom: '16px' }}>
                  Add, edit, or remove social profiles shown below the footer description.
                </p>
                {(formData.footerPage.socialLinks || []).map((link, index) => (
                  <SocialLinkRow
                    key={link.id}
                    link={link}
                    onChange={(field, value) => updateSocialLinks(index, field, value)}
                    onRemove={() => removeSocialLink(index)}
                  />
                ))}
              </div>

              <div className="settings-subsection">
                <h4>3. Categories</h4>
                <div className="admin-form-group">
                  <label>Section Title</label>
                  <input
                    type="text"
                    value={formData.footerPage.categoriesTitle}
                    onChange={(e) => updateFooterPage('categoriesTitle', e.target.value)}
                  />
                  <p className="admin-field-hint">
                    Category links are loaded automatically from Product Categories. Up to 7 active
                    categories appear in the footer, ordered by creation date. Manage categories in
                    the Product Categories section.
                  </p>
                </div>
              </div>

              <div className="settings-subsection">
                <div className="footer-section-header">
                  <h4>4. Bottom Bar &amp; Legal Links</h4>
                  <button type="button" className="action-btn-secondary" onClick={() => addFooterLink('legalLinks')}>
                    <FaPlus /> Add Legal Link
                  </button>
                </div>
                <div className="admin-form-group">
                  <label>Copyright Name (optional)</label>
                  <input
                    type="text"
                    value={formData.footerPage.copyrightText}
                    onChange={(e) => updateFooterPage('copyrightText', e.target.value)}
                    placeholder="Leave empty to use store name"
                  />
                </div>
                {formData.footerPage.legalLinks.map((link, index) => (
                  <FooterLinkRow
                    key={link.id}
                    link={link}
                    onChange={(field, value) => updateFooterLinks('legalLinks', index, field, value)}
                    onRemove={() => removeFooterLink('legalLinks', index)}
                  />
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button 
              type="button" 
              className="action-btn-secondary"
              onClick={() => {
                if (cmsData) {
                  setFormData(buildFormState(cmsData));
                  addToast('Form reset to saved settings', 'info');
                }
              }}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className={`action-btn-primary ${isSaving ? 'disabled' : ''}`}
              disabled={isSaving}
            >
              {isSaving ? 'Saving Settings...' : 'Save Site Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSiteSettings;
