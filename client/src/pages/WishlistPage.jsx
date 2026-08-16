import { Link } from 'react-router-dom';
import ProductCard from '../components/product/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';

const WishlistPage = () => {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (loading) return <div className="container-main py-20">Loading...</div>;

  if (!items || items.length === 0) {
    return (
      <div className="container-main py-20 text-center">
        <h1 className="section-heading">Your Wishlist is Empty</h1>
        <p className="text-brand-gray-500 mt-4">Save products you love and find them here later.</p>
        <Link to="/products" className="btn-primary inline-flex mt-6">CONTINUE SHOPPING</Link>
      </div>
    );
  }

  return (
    <div className="container-main py-10">
      <h1 className="section-heading mb-6">Your Wishlist</h1>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((p) => (
          <div key={p._id} className="relative">
            <ProductCard product={p} />
            <div className="mt-2 flex items-center justify-between">
              <div className="text-sm text-brand-gray-600">{p.brand}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => removeFromWishlist(p._id)} className="text-sm text-red-600">Remove</button>
                <Link to={`/product/${p.slug}`} className="text-sm text-brand-black">View</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WishlistPage;
