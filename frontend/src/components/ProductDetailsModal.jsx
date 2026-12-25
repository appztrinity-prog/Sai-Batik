import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes, FaWhatsapp } from 'react-icons/fa';
import { getImageUrl } from '../services/api';
import { buildProductAlt } from '../utils/seoImageAlt';
import './ProductDetailsModal.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800';

const ProductDetailsModal = ({ product, isOpen, onClose, onEnquiry }) => {
  const colors = useMemo(() => {
    if (!Array.isArray(product?.colors)) return [];
    return product.colors.filter((c) => c && (c.colorName || c.imageUrl));
  }, [product]);

  const [selectedColorIndex, setSelectedColorIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setSelectedColorIndex(0);
    }
  }, [isOpen, product?.id]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const inStock = Number(product.stock) > 0;
  const activeColor = colors[selectedColorIndex] || null;
  const displayImage =
    activeColor?.imageUrl || product.image || product.imageUrl || FALLBACK_IMAGE;
  const sizeValue = (
    product.size ||
    product.weightUnit ||
    product.weightUnitSize ||
    product.weight ||
    ''
  ).trim();
  const descriptionText = (
    product.description ||
    product.shortDescription ||
    ''
  ).trim();
  const categoryLabel = (product.categoryName || '').trim();

  const handleEnquiryClick = () => {
    onClose?.();
    onEnquiry?.(product);
  };

  return createPortal(
    <div
      className="product-details-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-details-title"
      onClick={onClose}
    >
      <div
        className="product-details-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="product-details-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          <FaTimes />
        </button>

        <div className="product-details-grid">
          <div className="product-details-media">
            <img
              src={getImageUrl(displayImage)}
              alt={buildProductAlt(
                activeColor?.colorName
                  ? `${product.name} - ${activeColor.colorName}`
                  : product.name
              )}
              className="product-details-image"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          <div className="product-details-info">
            {categoryLabel && (
              <span className="product-details-category">{categoryLabel}</span>
            )}

            <h2 id="product-details-title" className="product-details-title">
              {product.name}
            </h2>

            {product.price != null && product.price !== '' && (
              <div className="product-details-price-row">
                <span className="product-details-price">
                  LKR {Number(product.price).toFixed(2)}
                </span>
                {product.oldPrice != null && product.oldPrice > product.price && (
                  <span className="product-details-old-price">
                    LKR {Number(product.oldPrice).toFixed(2)}
                  </span>
                )}
              </div>
            )}

            <div
              className={`product-details-availability ${
                inStock ? 'available' : 'unavailable'
              }`}
            >
              <span
                className={`product-details-status-dot ${
                  inStock ? 'available' : 'unavailable'
                }`}
              />
              {inStock ? 'Available' : 'Currently Unavailable'}
            </div>

            {sizeValue && (
              <div className="product-details-meta-block">
                <span className="product-details-meta-label">Size</span>
                <span className="product-details-size-pill">{sizeValue}</span>
              </div>
            )}

            {colors.length > 0 && (
              <div className="product-details-meta-block">
                <span className="product-details-meta-label">
                  Colors{activeColor?.colorName ? `: ${activeColor.colorName}` : ''}
                </span>
                <div className="product-details-color-list">
                  {colors.map((color, idx) => (
                    <button
                      key={`${color.colorName || 'color'}-${idx}`}
                      type="button"
                      className={`product-details-color-chip ${
                        idx === selectedColorIndex ? 'active' : ''
                      }`}
                      onClick={() => setSelectedColorIndex(idx)}
                    >
                      {color.colorName || `Color ${idx + 1}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {descriptionText && (
              <div className="product-details-meta-block">
                <span className="product-details-meta-label">Description</span>
                <p className="product-details-description">{descriptionText}</p>
              </div>
            )}

            <div className="product-details-actions">
              <button
                type="button"
                className={`product-details-enquiry-btn ${
                  !inStock ? 'disabled' : ''
                }`}
                disabled={!inStock}
                onClick={handleEnquiryClick}
              >
                <FaWhatsapp />
                Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProductDetailsModal;
