/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import cmsService, { mapHomeResponse } from '../services/cmsService';
import footerService, { mapFooterApiToFrontend } from '../services/footerService';
import siteSettingsService from '../services/siteSettingsService';
import contactSettingsService from '../services/contactSettingsService';

const CMSContext = createContext(null);

export const CMSProvider = ({ children }) => {
  const [cmsData, setCmsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCMSData = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Each request degrades independently so a single failure never blanks the
    // shared layout (Navbar/Footer). Defaults come from the service mappers.
    const [home, footer, siteSettings, contactSettings] = await Promise.all([
      cmsService.getHomeSettings().catch((err) => {
        console.error('Failed to load home CMS settings:', err);
        return null;
      }),
      footerService.getFooterSettings().catch((err) => {
        console.error('Failed to load footer CMS settings:', err);
        return null;
      }),
      siteSettingsService.getSiteSettings().catch(() => null),
      contactSettingsService.getContactSettings().catch(() => null),
    ]);

    const safeHome = home || mapHomeResponse({});
    const safeFooter = footer || mapFooterApiToFrontend({});

    const waDigits = String(siteSettings?.whatsappNumber || '').replace(/\D/g, '');
    const syncedWhatsAppUrl = waDigits ? `https://wa.me/${waDigits}` : '';

    setCmsData({
      ...safeHome,
      ...safeFooter,
      socials: {
        ...(safeFooter.socials || {}),
        ...(syncedWhatsAppUrl ? { whatsapp: syncedWhatsAppUrl } : {}),
      },
      storeName: siteSettings?.storeName || contactSettings?.storeName || safeHome.storeName || 'Sai Batik',
      logo: siteSettings?.storeLogo || safeHome.logo || safeFooter.logo || '/logo.png',
      address: contactSettings?.address || siteSettings?.physicalAddress || safeFooter.address || '',
      contactPhone: contactSettings?.contactPhone || safeFooter.contactPhone || '',
      contactEmail: contactSettings?.contactEmail || safeFooter.contactEmail || '',
      whatsappNumber: siteSettings?.whatsappNumber || '',
      supermarketTimings:
        siteSettings != null
          ? siteSettings.supermarketOpeningHours ?? ''
          : contactSettings?.supermarketTimings ?? safeHome.supermarketTimings ?? '',
      foodCornerTimings:
        siteSettings != null
          ? siteSettings.foodCornerOpeningHours ?? ''
          : safeHome.foodCornerTimings ?? '',
    });

    if (!home && !footer) {
      setError('Some site content could not be loaded. Showing default content.');
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCMSData();
  }, [fetchCMSData]);

  const updateHomeData = async (newData) => {
    const updated = await cmsService.updateHomeSettings(newData);
    setCmsData((prev) => ({ ...prev, ...updated }));
    return updated;
  };

  const updateFooterData = async (formData) => {
    const updated = await footerService.saveFooterFromAdmin(formData);
    setCmsData((prev) => ({ ...prev, ...updated }));
    return updated;
  };

  return (
    <CMSContext.Provider
      value={{
        cmsData,
        loading,
        error,
        refreshCMS: fetchCMSData,
        updateHomeData,
        updateFooterData,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) throw new Error('useCMS must be used within a CMSProvider');
  return context;
};
