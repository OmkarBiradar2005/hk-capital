import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  ShoppingBag,
  Star,
  Truck,
  RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../services/api';
import { resolveImageUrl } from '../utils/helpers';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice, getPrimaryImage } from '../utils/helpers';
import { openWhatsAppOrder } from '../utils/whatsapp';

const ProductDetailPage = () => {
  const { slug } = useParams();

  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Fetch product from MongoDB through the existing API
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(`/products/${slug}`);

        const fetchedProduct = response.data.data.product;

        setProduct(fetchedProduct);

        // Set primary image
        setSelectedImage(getPrimaryImage(fetchedProduct.images));

        // Automatically select the first available color
        if (fetchedProduct.colors?.length > 0) {
          setSelectedColor(fetchedProduct.colors[0]);
        }

        // Automatically select the first available size
        if (fetchedProduct.sizes?.length > 0) {
          setSelectedSize(fetchedProduct.sizes[0]);
        }
      } catch (err) {
        console.error('Error loading product:', err);

        setError(
          err.response?.data?.message || 'Unable to load this product.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  // Find stock for the selected color + size
  const selectedVariant = product?.variants?.find(
    (variant) =>
      variant.color === selectedColor &&
      variant.size === selectedSize
  );

  const selectedStock = selectedVariant?.stock ?? 0;

  const handleQuantityDecrease = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const handleQuantityIncrease = () => {
    if (selectedStock > 0) {
      setQuantity((current) =>
        Math.min(current + 1, selectedStock)
      );
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

    if (product.sizes?.length > 0 && !selectedSize) {
      toast.error('Please select a size.');
      return;
    }

    if (product.colors?.length > 0 && !selectedColor) {
      toast.error('Please select a color.');
      return;
    }

    if (product.variants?.length > 0 && selectedStock <= 0) {
      toast.error('This size and color combination is out of stock.');
      return;
    }

    await addToCart(
      product,
      selectedColor || 'Default',
      selectedSize || 'Default',
      quantity
    );
  };

  const handleOrderNow = () => {
    if (!product) return;

    if (product.sizes?.length > 0 && !selectedSize) {
      toast.error('Please select a size.');
      return;
    }

    if (product.colors?.length > 0 && !selectedColor) {
      toast.error('Please select a color.');
      return;
    }

    if (product.variants?.length > 0 && selectedStock <= 0) {
      toast.error('This size and color combination is out of stock.');
      return;
    }

    openWhatsAppOrder(
      product,
      selectedSize || 'Default',
      selectedColor || 'Default',
      quantity
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="container-main py-20">
        <div className="animate-pulse">
          <div className="h-8 bg-brand-gray-100 w-48 mb-10" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-[4/5] bg-brand-gray-100" />

            <div className="space-y-5">
              <div className="h-5 bg-brand-gray-100 w-32" />
              <div className="h-10 bg-brand-gray-100 w-3/4" />
              <div className="h-8 bg-brand-gray-100 w-32" />
              <div className="h-20 bg-brand-gray-100 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="container-main py-20 text-center">
        <h1 className="section-heading">Product Not Found</h1>

        <p className="text-brand-gray-500 mt-4">
          {error || 'This product is no longer available.'}
        </p>

        <Link
          to="/products"
          className="btn-primary inline-flex mt-8"
        >
          <ArrowLeft size={16} />
          Back to Products
        </Link>
      </div>
    );
  }

  const discount =
    product.discount ||
    (product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100
        )
      : 0);

  const images = [...(product.images || [])].sort(
    (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
  );

  return (
    <div className="container-main py-10 md:py-16">

      {/* Breadcrumb */}
      <div className="mb-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm text-brand-gray-500 hover:text-brand-black"
        >
          <ArrowLeft size={16} />
          Back to Products
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

        {/* ================= IMAGE SECTION ================= */}
        <div>

          {/* Main image */}
          <div className="relative aspect-[4/5] bg-brand-gray-100 overflow-hidden">
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />

            {product.isNewArrival && (
              <span className="badge-new absolute top-4 left-4">
                New
              </span>
            )}

            {discount > 0 && (
              <span className="badge-sale absolute top-4 left-4 mt-8">
                -{discount}%
              </span>
            )}
          </div>

          {/* Thumbnail images */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 mt-4">
              {images.map((image, index) => (
                <button
                  key={image._id || index}
                  type="button"
                  onClick={() => setSelectedImage(resolveImageUrl(image.url))}
                  className={`aspect-square overflow-hidden border-2 ${
                    selectedImage === resolveImageUrl(image.url)
                      ? 'border-brand-gold'
                      : 'border-transparent'
                  }`}
                >
                  <img
                    src={resolveImageUrl(image.url)}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ================= PRODUCT INFORMATION ================= */}
        <div>

          {/* Brand */}
          {product.brand && (
            <p className="text-brand-gray-400 uppercase tracking-[0.2em] text-xs mb-3">
              {product.brand}
            </p>
          )}

          {/* Product name */}
          <h1 className="font-serif text-3xl md:text-4xl leading-tight text-brand-black">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mt-4">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  size={16}
                  className={
                    index < Math.floor(product.rating || 0)
                      ? 'text-brand-gold fill-brand-gold'
                      : 'text-brand-gray-300'
                  }
                />
              ))}
            </div>

            <span className="text-sm text-brand-gray-500">
              {product.rating || 0} ({product.reviewCount || 0} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mt-6">
            <span className="text-2xl font-semibold text-brand-black">
              {formatPrice(product.price)}
            </span>

            {product.originalPrice > product.price && (
              <span className="text-brand-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}

            {discount > 0 && (
              <span className="text-sm font-medium text-red-600">
                {discount}% OFF
              </span>
            )}
          </div>

          {/* Description */}
          <div className="mt-8 border-t border-brand-gray-200 pt-6">
            <h2 className="font-medium text-brand-black mb-3">
              Description
            </h2>

            <p className="text-brand-gray-600 leading-7">
              {product.description}
            </p>
          </div>

          {/* ================= COLOR ================= */}
          {product.colors?.length > 0 && (
            <div className="mt-8">
              <div className="flex justify-between mb-3">
                <h2 className="font-medium text-brand-black">
                  Color
                </h2>

                <span className="text-sm text-brand-gray-500">
                  {selectedColor}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      setQuantity(1);
                    }}
                    className={`px-4 py-2 border text-sm transition ${
                      selectedColor === color
                        ? 'border-brand-black bg-brand-black text-white'
                        : 'border-brand-gray-300 text-brand-black hover:border-brand-black'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ================= SIZE ================= */}
          {product.sizes?.length > 0 && (
            <div className="mt-7">
              <div className="flex justify-between mb-3">
                <h2 className="font-medium text-brand-black">
                  Size
                </h2>

                <span className="text-sm text-brand-gray-500">
                  {selectedSize}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const variant = product.variants?.find(
                    (item) =>
                      item.color === selectedColor &&
                      item.size === size
                  );

                  const stock = variant?.stock ?? 0;

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={
                        product.variants?.length > 0 &&
                        stock <= 0
                      }
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`min-w-[52px] px-4 py-2 border text-sm transition ${
                        selectedSize === size
                          ? 'border-brand-black bg-brand-black text-white'
                          : 'border-brand-gray-300 text-brand-black hover:border-brand-black'
                      } ${
                        product.variants?.length > 0 &&
                        stock <= 0
                          ? 'opacity-40 cursor-not-allowed line-through'
                          : ''
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= STOCK ================= */}
          <div className="mt-6">
            {product.variants?.length > 0 ? (
              selectedStock > 0 ? (
                <p className="text-sm text-green-700">
                  {selectedStock <= 5
                    ? `Only ${selectedStock} left in this combination`
                    : 'In stock'}
                </p>
              ) : (
                <p className="text-sm text-red-600">
                  This combination is currently out of stock.
                </p>
              )
            ) : product.totalStock > 0 ? (
              <p className="text-sm text-green-700">
                In stock
              </p>
            ) : (
              <p className="text-sm text-red-600">
                Out of stock
              </p>
            )}
          </div>

          {/* ================= QUANTITY ================= */}
          <div className="mt-6">
            <h2 className="font-medium text-brand-black mb-3">
              Quantity
            </h2>

            <div className="inline-flex items-center border border-brand-gray-300">
              <button
                type="button"
                onClick={handleQuantityDecrease}
                className="w-11 h-11 hover:bg-brand-gray-100"
              >
                -
              </button>

              <span className="w-12 text-center">
                {quantity}
              </span>

              <button
                type="button"
                onClick={handleQuantityIncrease}
                disabled={
                  product.variants?.length > 0 &&
                  selectedStock <= quantity
                }
                className="w-11 h-11 hover:bg-brand-gray-100 disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          {/* ================= ACTIONS ================= */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={
                product.variants?.length > 0 &&
                selectedStock <= 0
              }
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={18} />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={handleOrderNow}
              disabled={
                product.variants?.length > 0 &&
                selectedStock <= 0
              }
              className="btn-gold w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MessageCircle size={18} />
              Order on WhatsApp
            </button>
          </div>

          {/* Wishlist */}
          {/* Wishlist Button */}
          {(() => {
            const isWish = isInWishlist(product._id);
            const onWishlistClick = (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isWish) removeFromWishlist(product._id);
              else addToWishlist(product);
            };
            return (
              <button
                type="button"
                onClick={onWishlistClick}
                className="w-full mt-3 h-12 border border-brand-gray-300 flex items-center justify-center gap-2 hover:border-brand-black transition"
              >
                <Heart size={17} />
                {isWish ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </button>
            );
          })()}

          {/* ================= DELIVERY INFO ================= */}
          <div className="mt-10 border-t border-brand-gray-200">

            <div className="flex gap-4 py-5 border-b border-brand-gray-200">
              <Truck size={22} className="text-brand-gold shrink-0" />

              <div>
                <h3 className="font-medium">
                  Delivery
                </h3>

                <p className="text-sm text-brand-gray-500 mt-1">
                  {product.deliveryInfo || '3-7 business days'}
                </p>
              </div>
            </div>

            <div className="flex gap-4 py-5">
              <RotateCcw
                size={22}
                className="text-brand-gold shrink-0"
              />

              <div>
                <h3 className="font-medium">
                  Returns
                </h3>

                <p className="text-sm text-brand-gray-500 mt-1">
                  {product.returnInfo || '7-day easy returns'}
                </p>
              </div>
            </div>

          </div>

          {/* SKU */}
          {product.sku && (
            <p className="text-xs text-brand-gray-400 mt-5">
              Product ID: {product.sku}
            </p>
          )}

        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;