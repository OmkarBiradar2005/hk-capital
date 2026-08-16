import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingBag, User, Menu, X, ChevronDown } from 'lucide-react';
import Logo from '../../assets/hk-logo.jpeg';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const menCategories = [
  { label: "T-Shirts", to: "/category/men/mens-tshirts" },
  { label: "Shirts", to: "/category/men/mens-shirts" },
  { label: "Jeans", to: "/category/men/mens-jeans" },
  { label: "Trousers", to: "/category/men/mens-trousers" },
  { label: "Jackets", to: "/category/men/mens-jackets" },
  { label: "Hoodies", to: "/category/men/mens-hoodies" },
  { label: "Ethnic Wear", to: "/category/men/mens-ethnic" },
];

const womenCategories = [
  { label: "Tops", to: "/category/women/womens-tops" },
  { label: "Dresses", to: "/category/women/womens-dresses" },
  { label: "Jeans", to: "/category/women/womens-jeans" },
  { label: "Kurtis", to: "/category/women/womens-kurtis" },
  { label: "Sarees", to: "/category/women/womens-sarees" },
  { label: "Jackets", to: "/category/women/womens-jackets" },
  { label: "Ethnic Wear", to: "/category/women/womens-ethnic" },
];

const shoeCategories = [
  { label: "Men's Sneakers", to: "/category/men/mens-sneakers" },
  { label: "Men's Formal", to: "/category/men/mens-formal-shoes" },
  { label: "Men's Sports", to: "/category/men/mens-sports-shoes" },
  { label: "Women's Sneakers", to: "/category/women/womens-sneakers" },
  { label: "Women's Heels", to: "/category/women/womens-heels" },
  { label: "Women's Flats", to: "/category/women/womens-flats" },
];

const Navbar = () => {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const DropdownMenu = ({ items, title }) => (
    <div
      className="relative group"
      onMouseEnter={() => setActiveDropdown(title)}
      onMouseLeave={() => setActiveDropdown(null)}
    >
      <button className="flex items-center gap-1 text-xs tracking-widest uppercase font-medium text-brand-gray-700 hover:text-brand-black py-6 transition-colors">
        {title}
        <ChevronDown size={12} className={`transition-transform ${activeDropdown === title ? 'rotate-180' : ''}`} />
      </button>
      <div className={`absolute top-full left-1/2 -translate-x-1/2 bg-white border border-brand-gray-200 shadow-premium min-w-[180px] z-50 transition-all duration-200 ${activeDropdown === title ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1'}`}>
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setActiveDropdown(null)}
            className="block px-5 py-3 text-xs uppercase tracking-wider text-brand-gray-600 hover:text-brand-black hover:bg-brand-gray-50 border-b border-brand-gray-100 last:border-0 transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <header className={`sticky top-0 z-40 bg-white transition-shadow duration-300 ${scrolled ? 'shadow-md' : 'border-b border-brand-gray-200'}`}>
      <div className="container-main">
        <div className="flex items-center justify-between h-16 lg:h-20">

          {/* ─── Logo ─────────────────────────────────── */}
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <img src={Logo} alt="HK Capital logo" className="w-8 h-8 md:w-10 md:h-10 object-contain" />
            <span className="font-heading text-2xl lg:text-3xl text-brand-black tracking-tight">HK <span className="gold-text">Capital</span></span>
          </Link>

          {/* ─── Desktop Navigation ────────────────────── */}
          <nav className="hidden lg:flex items-center gap-8">
            <DropdownMenu title="Men" items={menCategories} />
            <DropdownMenu title="Women" items={womenCategories} />
            <DropdownMenu title="Shoes" items={shoeCategories} />
            <NavLink
              to="/products?isNewArrival=true"
              className="text-xs tracking-widest uppercase font-medium text-brand-gray-700 hover:text-brand-black py-6 transition-colors"
            >
              New Arrivals
            </NavLink>
            <NavLink
              to="/products?discount=true"
              className="text-xs tracking-widest uppercase font-medium text-error hover:text-red-700 py-6 transition-colors"
            >
              Sale
            </NavLink>
          </nav>

          {/* ─── Icons ────────────────────────────────── */}
          <div className="flex items-center gap-1 lg:gap-3">
            {/* Search */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-brand-gray-600 hover:text-brand-black transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2 text-brand-gray-600 hover:text-brand-black transition-colors" aria-label="Wishlist">
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-gold text-brand-black text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {wishlistCount > 9 ? '9+' : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2 text-brand-gray-600 hover:text-brand-black transition-colors"
              aria-label={`Cart (${cartCount})`}
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-brand-gold text-brand-black text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* Account */}
            {isAuthenticated ? (
              <Link
                to={isAdmin ? '/admin' : '/account'}
                className="p-2 text-brand-gray-600 hover:text-brand-black transition-colors"
                aria-label="Account"
              >
                <User size={20} />
              </Link>
            ) : (
              <Link to="/login" className="hidden lg:flex btn-outline btn-sm text-xs">
                Sign In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-brand-gray-600 hover:text-brand-black"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* ─── Search Bar ─────────────────────────────── */}
        {searchOpen && (
          <div className="border-t border-brand-gray-200 py-3 animate-fade-in">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                ref={searchRef}
                type="text"
                placeholder="Search for products, brands, categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input flex-grow text-sm"
                id="navbar-search-input"
              />
              <button type="submit" className="btn-primary px-6 py-2 text-xs">
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-brand-gray-500 hover:text-brand-black"
              >
                <X size={18} />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ─── Mobile Menu ────────────────────────────────── */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-brand-gray-200 animate-fade-in overflow-y-auto max-h-[80vh]">
          <nav className="container-main py-4 divide-y divide-brand-gray-100">
            {[
              { label: "Men's Clothing", to: "/category/men" },
              { label: "Women's Clothing", to: "/category/women" },
              { label: "Men's Shoes", to: "/category/men/mens-shoes" },
              { label: "Women's Shoes", to: "/category/women/womens-shoes" },
              { label: "New Arrivals", to: "/products?isNewArrival=true" },
              { label: "Sale", to: "/products?discount=true" },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3 text-sm text-brand-gray-700 hover:text-brand-black"
              >
                <span className="tracking-wider uppercase text-xs font-medium">{item.label}</span>
                <ChevronDown size={16} className="-rotate-90 text-brand-gray-400" />
              </Link>
            ))}
            {!isAuthenticated && (
              <div className="pt-4 flex gap-3">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary flex-1 text-center text-xs py-3">Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-outline flex-1 text-center text-xs py-3">Register</Link>
              </div>
            )}
            {isAuthenticated && (
              <div className="pt-4">
                <button onClick={() => { logout(); setMobileOpen(false); }} className="text-xs text-brand-gray-500 uppercase tracking-wider">
                  Logout
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
