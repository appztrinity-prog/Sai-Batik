import { useState, useEffect } from 'react';
import { FaShieldAlt } from 'react-icons/fa';
import { useCMS } from '../context/CMSContext';
import bannerService from '../services/bannerService';
import { mergePageBanner } from '../constants/pageBannerDefaults';
import { getImageUrl } from '../services/api';

const AuthLayout = ({ formTitle, formSubtitle, children }) => {
  const { cmsData } = useCMS();
  const storeName = cmsData?.storeName || 'Sai Batik';
  const storeLogo = cmsData?.logo ? getImageUrl(cmsData.logo) : '/logo.png';
  const [homeBannerBg, setHomeBannerBg] = useState(() => {
    const fallback = mergePageBanner('home', null);
    return getImageUrl(fallback.backgroundImage || fallback.image);
  });

  useEffect(() => {
    let active = true;
    bannerService
      .getStorefrontBanner()
      .then((data) => {
        if (!active) return;
        const merged = mergePageBanner('home', data);
        const url = getImageUrl(merged.backgroundImage || merged.image);
        if (url) setHomeBannerBg(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="modern-auth-page login-page-enter">
      <div className="auth-split-layout">
        <div
          className="auth-brand-side"
          style={homeBannerBg ? { backgroundImage: `url('${homeBannerBg}')` } : undefined}
        >
          <div className="brand-overlay" />
          <div className="brand-content">
            <div className="brand-logo-wrap animate-fade-in-up">
              <img
                src={storeLogo}
                alt={storeName}
                onError={(e) => {
                  e.target.src = '/logo.png';
                }}
              />
            </div>
            <h1 className="brand-welcome animate-fade-in-up delay-1">Welcome Back!</h1>
            <p className="brand-tagline animate-fade-in-up delay-2">
              Secure access for Admins and Managers.
            </p>
            <div className="brand-feature-box animate-fade-in-up delay-3">
              <div className="brand-feature-icon">
                <FaShieldAlt />
              </div>
              <div>
                <strong>Secure Management Portal</strong>
                <p>Manage products, offers, enquiries and store content with ease.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form-side">
          <div className="auth-form-card animate-fade-in">
            <div className="form-header">
              <h2>{formTitle}</h2>
              {formSubtitle ? <p>{formSubtitle}</p> : null}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
