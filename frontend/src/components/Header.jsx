import { useState, useEffect } from 'react';
import { FiX, FiMenu } from 'react-icons/fi';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { useEnquiry } from '../context/EnquiryContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl } from '../services/api';
import { buildStoreLogoAlt } from '../utils/seoImageAlt';
import { NAV_LINKS } from '../constants/navLinks';
import './Header.css';

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  const { cmsData } = useCMS();
  const { openEnquiry } = useEnquiry();
  const { user, isAdmin, isManager } = useAuth();

  const storeName = cmsData?.storeName || 'Sai Batik';
  const showDashboard = user && (isAdmin || isManager);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    let scrollTimer = null;

    const handleScroll = () => {
      setIsScrolling(true);
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        setIsScrolling(false);
      }, 200);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, []);

  if (path.startsWith('/admin') || path.startsWith('/manager') || path === '/login' || path === '/forgot-password' || path === '/reset-password') return null;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleEnquiryClick = (e) => {
    e.preventDefault();
    closeMobileMenu();
    openEnquiry({ enquirySource: 'general' });
  };



  const handleDashboardClick = () => {
    closeMobileMenu();
    if (user) {
      navigate(isAdmin ? '/admin/dashboard' : '/manager/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <header className={`header ${isScrolling ? 'scrolled' : ''}`}>
      {/* Main Header */}
      <div className="main-header">
        <div className="main-header-content container">
          {/* Logo */}
          <div className="logo-container">
            <Link to="/" className="logo-link" aria-label={storeName}>
              <img
                src={getImageUrl(cmsData?.logo) || '/logo.png'}
                alt={buildStoreLogoAlt()}
                className="logo"
                width="180"
                height="60"
                loading="eager"
                decoding="async"
                onError={(e) => {
                  // First failure: fall back to the bundled logo asset.
                  // Second failure: hide the image and show the store name text
                  // so the Navbar branding is never blank.
                  if (e.currentTarget.dataset.fallbackApplied) {
                    e.currentTarget.style.display = 'none';
                    const text = e.currentTarget.nextElementSibling;
                    if (text) text.style.display = 'inline';
                    return;
                  }
                  e.currentTarget.dataset.fallbackApplied = '1';
                  e.currentTarget.src = '/logo.png';
                }}
              />
              <span className="logo-text-fallback" style={{ display: 'none' }}>
                {storeName}
              </span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className={`navigation ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
            <ul className="nav-list">
              {NAV_LINKS.map((item) => {
                const isActive =
                  path === item.path || (item.altPaths || []).includes(path);
                return (
                  <li key={item.id}>
                    <Link
                      to={item.path}
                      onClick={closeMobileMenu}
                      className={`nav-link ${isActive ? 'active' : ''}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="mobile-only-link">
                <button type="button" onClick={handleEnquiryClick} className="nav-link nav-link-btn">
                  Enquiry Now
                </button>
              </li>
              {showDashboard && (
                <li className="mobile-only-link">
                  <button
                    type="button"
                    onClick={handleDashboardClick}
                    className="nav-link nav-link-dashboard nav-link-btn"
                  >
                    Dashboard
                  </button>
                </li>
              )}
            </ul>
          </nav>

          {/* Utilities */}
          <div className="header-utils">

            <div className="auth-buttons">
              {showDashboard && (
                <button
                  type="button"
                  className="auth-nav-btn auth-nav-login auth-nav-dashboard"
                  onClick={handleDashboardClick}
                >
                  Dashboard
                </button>
              )}
              <button
                type="button"
                className="auth-nav-btn auth-nav-apply"
                onClick={handleEnquiryClick}
              >
                Enquiry Now
              </button>
            </div>

            <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle Menu">
              {isMobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
