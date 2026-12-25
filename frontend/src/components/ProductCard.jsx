import { useState } from 'react';
import { FaEye, FaWhatsapp } from 'react-icons/fa';
import { getImageUrl } from '../services/api';
import { buildProductAlt } from '../utils/seoImageAlt';
import ProductDetailsModal from './ProductDetailsModal';
import './ProductCard.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800';

const ProductCard = ({
  product,
  onEnquiry,
  className = '',
  variant = 'default',
  showQuantityBadge = true,
}) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const inStock = Number(product.stock) > 0;
  const isMinimal = variant === 'minimal';
  const sizeOrWeight = (
    product.size ||
    product.weightUnit ||
    product.weightUnitSize ||
    product.weight ||
    ''
  ).trim();

  return (
    <>
      <article
        className={`store-product-card ${isMinimal ? 'store-product-card--minimal' : ''} ${className}`.trim()}
      >
        <div
          className="store-product-image-wrap"
          onClick={() => setIsDetailsOpen(true)}
          role="button"
          tabIndex={0}
          aria-label={`View details for ${product.name}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsDetailsOpen(true);
            }
          }}
        >
          <img
            src={getImageUrl(product.image)}
            alt={buildProductAlt(product.name)}
            className="store-product-image"
            loading="lazy"
            decoding="async"
            width="320"
            height="240"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = FALLBACK_IMAGE;
            }}
          />
          {showQuantityBadge && sizeOrWeight ? (
            <span className="store-product-quantity-badge">{sizeOrWeight}</span>
          ) : null}
        </div>

        <div className="store-product-body">
          <h3
            className="store-product-name store-product-name--clickable"
            title={product.name}
            onClick={() => setIsDetailsOpen(true)}
          >
            {product.name}
          </h3>

          {!isMinimal && product.price != null && product.price !== '' && (
            <div className="store-product-price-block">
              <span className="store-product-price">LKR {Number(product.price).toFixed(2)}</span>
              {product.oldPrice != null && product.oldPrice > product.price && (
                <span className="store-product-old-price">LKR {Number(product.oldPrice).toFixed(2)}</span>
              )}
            </div>
          )}

          <div className={`store-product-availability ${inStock ? 'available' : 'unavailable'}`}>
            <span className={`store-status-dot ${inStock ? 'green' : 'red'}`} />
            {inStock ? 'Available' : 'Currently Unavailable'}
          </div>

          <div className="store-product-actions">
            <button
              type="button"
              className="store-product-details-btn"
              aria-label={`View product ${product.name}`}
              onClick={() => setIsDetailsOpen(true)}
            >
              <FaEye className="store-details-icon" />
              View product
            </button>

            <button
              type="button"
              className={`store-product-enquiry-btn ${!inStock ? 'disabled' : ''}`}
              disabled={!inStock}
              aria-label={`Enquire about ${product.name}`}
              title={
                inStock
                  ? 'Open product enquiry form'
                  : 'Enquiry is unavailable because this product is currently out of stock.'
              }
              onClick={() => onEnquiry?.(product)}
            >
              <FaWhatsapp className="store-whatsapp-icon" />
              Enquiry
            </button>
          </div>
        </div>
      </article>

      <ProductDetailsModal
        product={product}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        onEnquiry={onEnquiry}
      />
    </>
  );
};

export default ProductCard;
