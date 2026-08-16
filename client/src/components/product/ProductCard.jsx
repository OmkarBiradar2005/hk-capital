import { useState } from 'react';
import { useWishlist } from '../../context/WishlistContext';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, MessageCircle, ShoppingBag, Star } from 'lucide-react';
import { formatPrice, calcDiscount, getPrimaryImage, resolveImageUrl } from '../../utils/helpers';
import Logo from '../../assets/hk-logo.jpeg';
import { openWhatsAppEnquiry } from '../../utils/whatsapp';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const wishlisted = isInWishlist(product._id);
  const [addingToCart, setAddingToCart] = useState(false);

  const primaryImage = getPrimaryImage(product.images);
  const secondaryImage = product.images?.length > 1 ? resolveImageUrl(product.images[1]) : null;

  // If resolver returned the placeholder path (no image), use local hk logo asset as fallback
  const primarySrc = (primaryImage && !String(primaryImage).includes('placeholder')) ? primaryImage : Logo;
  const secondarySrc = (secondaryImage && !String(secondaryImage).includes('placeholder')) ? secondaryImage : null;
  const discount = product.discount || calcDiscount(product.price, product.originalPrice);

  const handleOrderNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Redirect to product detail page to select size/color before ordering
    navigate(`/product/${product.slug}`);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    // If product has variants, go to detail page to select
    if (product.sizes?.length > 0 || product.colors?.length > 0) {
      navigate(`/product/${product.slug}`);
      return;
    }
    setAddingToCart(true);
    await addToCart(product, 'Default', 'Default', 1);
    setAddingToCart(false);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (wishlisted) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <Link to={`/product/${product.slug}`} className="product-card block" id={`product-card-${product._id}`}>
      {/* Image Container */}
      <div className="product-card-image">
        {/* Primary Image */}
        <img
          src={primarySrc}
          alt={product.name}
          className="absolute inset-0"
          loading="lazy"
        />
        {/* Secondary Image on hover */}
        {secondaryImage && (
          <img
            src={secondarySrc}
            alt={`${product.name} alternate view`}
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            loading="lazy"
          />
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNewArrival && <span className="badge-new">New</span>}
          {discount > 0 && <span className="badge-sale">-{discount}%</span>}
          {product.isBestSeller && <span className="badge-bestseller">Best Seller</span>}
          {product.totalStock === 0 && (
            <span className="badge bg-brand-gray-500 text-white">Out of Stock</span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-brand-gold ${wishlisted ? 'opacity-100 !bg-brand-gold' : ''}`}
        >
          <Heart
            size={16}
            className={wishlisted ? 'text-brand-black fill-brand-black' : 'text-brand-gray-600'}
          />
        </button>

        {/* Quick actions overlay */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex flex-col gap-1.5 p-3">
          <button
            onClick={handleOrderNow}
            disabled={product.totalStock === 0}
            className="btn-gold w-full text-xs py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MessageCircle size={14} />
            Order Now
          </button>
          <button
            onClick={handleAddToCart}
            disabled={product.totalStock === 0 || addingToCart}
            className="btn-primary w-full text-xs py-2.5 disabled:opacity-50"
          >
            <ShoppingBag size={14} />
            {addingToCart ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Card Info */}
      <div className="p-4 pt-3">
        {product.brand && (
          <p className="text-brand-gray-400 text-xs uppercase tracking-wider mb-1">{product.brand}</p>
        )}
        <h3 className="text-brand-black text-sm font-medium leading-snug line-clamp-2 mb-2">
          {product.name}
        </h3>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={11}
                  className={i < Math.floor(product.rating) ? 'text-brand-gold fill-brand-gold' : 'text-brand-gray-300'}
                />
              ))}
            </div>
            <span className="text-brand-gray-400 text-xs">({product.reviewCount})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-brand-black font-semibold text-sm">{formatPrice(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-brand-gray-400 text-xs line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
