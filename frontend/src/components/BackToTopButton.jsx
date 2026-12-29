import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FiArrowUp } from 'react-icons/fi';
import './BackToTopButton.css';

const BackToTopButton = () => {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  const isHiddenRoute =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/manager') ||
    pathname === '/login' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password';

  useEffect(() => {
    if (isHiddenRoute) return undefined;

    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHiddenRoute]);

  if (isHiddenRoute) return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      className={`back-to-top-btn ${visible ? 'visible' : ''}`}
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
    >
      <FiArrowUp aria-hidden="true" />
    </button>
  );
};

export default BackToTopButton;
