import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, Truck, RotateCcw, HeadphonesIcon, Package } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';

// ─── Hero Section ─────────────────────────────────────────────────────────
const HeroSection = () => (
  <section className="relative bg-brand-black overflow-hidden min-h-[85vh] flex items-center">
    {/* Background pattern */}
    <div
      className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: `repeating-linear-gradient(45deg, #C9A84C 0, #C9A84C 1px, transparent 0, transparent 50%)`,
        backgroundSize: '20px 20px',
      }}
    />
    <div className="absolute inset-0 bg-gradient-to-r from-brand-black via-brand-black/95 to-brand-black/70" />

    <div className="container-main relative z-10 py-20">
      <div className="max-w-2xl">
        <p className="text-brand-gold text-xs tracking-[0.3em] uppercase mb-6 animate-fade-in">
          HK Capital Premium Clothing
        </p>
        <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl text-white leading-none mb-6 animate-fade-in">
          Style That
          <br />
          <span className="gold-text">Defines You</span>
        </h1>
        <div className="w-16 h-[2px] bg-brand-gold mb-8" />
        <p className="text-brand-gray-300 text-lg leading-relaxed mb-10 max-w-lg animate-fade-in">
          Discover the latest premium fashion for men and women. From everyday essentials to statement pieces.
        </p>
        <div className="flex flex-wrap gap-4 animate-fade-in">
          <Link to="/category/men" className="btn-gold btn-lg">
            Shop Men
            <ArrowRight size={18} />
          </Link>
          <Link to="/category/women" className="btn-outline-gold btn-lg">
            Shop Women
            <ArrowRight size={18} />
          </Link>
          <Link to="/products?productType=shoes" className="btn-ghost btn-lg text-brand-gray-300 hover:text-white">
            Shop Shoes
          </Link>
        </div>
      </div>
    </div>

    {/* Scroll indicator */}
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
      <span className="text-brand-gray-500 text-xs tracking-widest uppercase">Scroll</span>
      <div className="w-[1px] h-8 bg-gradient-to-b from-brand-gray-500 to-transparent" />
    </div>
  </section>
);

// ─── Category Cards ───────────────────────────────────────────────────────
const categories = [
  {
    title: "Men's Clothing",
    subtitle: "Shirts, T-Shirts, Jeans & More",
    to: "/category/men",
    // use local assets only; none available → render premium dark card
    image: null,
  },
  {
    title: "Women's Clothing",
    subtitle: "Tops, Dresses, Kurtis & More",
    to: "/category/women",
    image: null,
  },
  {
    title: "Men's Shoes",
    subtitle: "Sneakers, Formal & Sports",
    to: "/category/men/mens-sneakers",
    image: null,
  },
  {
    title: "Women's Shoes",
    subtitle: "Heels, Flats, Sneakers & More",
    to: "/category/women/womens-sneakers",
    image: null,
  },
];

const CategoriesSection = () => (
  <section className="section-padding bg-brand-cream">
    <div className="container-main">
      <div className="text-center mb-12">
        <p className="section-subheading">Browse by Category</p>
        <h2 className="section-heading mt-2">Shop Your Style</h2>
        <div className="gold-divider" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <Link
            key={cat.to}
            to={cat.to}
            aria-label={cat.title}
            className="group block relative overflow-hidden rounded-2xl transform transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl border border-transparent hover:border-brand-gold"
          >
            {/* Background (image if available, otherwise premium dark card) */}
            <div className="absolute inset-0">
              {cat.image ? (
                <div
                  className="absolute inset-0 bg-center bg-cover transform transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url(${cat.image})` }}
                  role="img"
                  aria-label={cat.title}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#0b0b0b] to-[#111111]" />
              )}

              {/* Strong dark gradient overlay for text contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />

              {/* subtle gold top accent */}
              <div className="absolute top-0 left-0 w-0 h-1 bg-transparent group-hover:w-16 group-hover:bg-brand-gold rounded-br-md transition-all duration-300" />
            </div>

            {/* Content */}
            <div className="relative z-10 p-6 lg:p-8 h-full flex flex-col justify-between min-h-[240px] lg:min-h-[300px]">
              <div>
                <h3 className="font-heading text-2xl md:text-3xl text-white leading-snug tracking-tight drop-shadow-[0_6px_18px_rgba(0,0,0,0.8)]">{cat.title}</h3>
                <p className="text-sm text-white/80 mt-2 max-w-[28ch] drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]">{cat.subtitle}</p>
              </div>

              <div className="flex items-center justify-between mt-6">
                <span className="text-sm uppercase tracking-widest text-brand-gold">Shop Now</span>
                <div className="flex items-center gap-2 text-brand-gold">
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

// ─── Offers Banner ────────────────────────────────────────────────────────
const OffersBanner = () => (
  <section className="bg-brand-gold py-16">
    <div className="container-main text-center">
      <p className="text-brand-black/60 text-xs tracking-[0.3em] uppercase mb-3">Limited Time</p>
      <h2 className="font-heading text-4xl md:text-5xl text-brand-black mb-4">
        Up to 50% Off
      </h2>
      <p className="text-brand-black/70 mb-8 max-w-md mx-auto">
        Explore our sale collection — premium fashion at incredible prices. Limited stock available.
      </p>
      <Link
        to="/products?discount=true"
        className="inline-flex items-center gap-2 bg-brand-black text-white px-8 py-4 text-xs tracking-widest uppercase font-medium hover:bg-brand-gray-800 transition-colors"
      >
        Shop the Sale <ArrowRight size={16} />
      </Link>
    </div>
  </section>
);

// ─── Why Shop With Us ─────────────────────────────────────────────────────
const whyShop = [
  { icon: Shield, title: "Premium Quality", desc: "Every product is carefully curated for quality and style." },
  { icon: Package, title: "Latest Fashion", desc: "Stay ahead with new arrivals every week." },
  { icon: Star, title: "Easy Ordering", desc: "Order directly via WhatsApp — fast and personal." },
  { icon: Truck, title: "Fast Delivery", desc: "Quick dispatch with reliable delivery partners." },
  { icon: RotateCcw, title: "Easy Returns", desc: "Hassle-free 7-day returns on all orders." },
  { icon: HeadphonesIcon, title: "24/7 Support", desc: "We're always here to help you." },
];

const WhyUsSection = () => (
  <section className="section-padding bg-brand-cream">
    <div className="container-main">
      <div className="text-center mb-12">
        <p className="section-subheading">Why Choose Us</p>
        <h2 className="section-heading mt-2">The HK Capital Difference</h2>
        <div className="gold-divider" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
        {whyShop.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="text-center group">
            <div className="w-14 h-14 border border-brand-gray-200 flex items-center justify-center mx-auto mb-4 group-hover:border-brand-gold group-hover:bg-brand-gold/5 transition-all duration-300">
              <Icon size={22} className="text-brand-gold" />
            </div>
            <h3 className="font-medium text-brand-black text-sm tracking-wide mb-2">{title}</h3>
            <p className="text-brand-gray-500 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ─── Product Section (New Arrivals / Best Sellers) ─────────────────────────
const ProductSection = ({ title, subtitle, queryParams, link }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/products?${queryParams}&limit=8`)
      .then(({ data }) => setProducts(data.data?.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [queryParams]);

  const skeletons = Array.from({ length: 4 });

  return (
    <section className="section-padding">
      <div className="container-main">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="section-subheading">{subtitle}</p>
            <h2 className="section-heading mt-2">{title}</h2>
            <div className="w-12 h-[2px] bg-brand-gold mt-4" />
          </div>
          <Link
            to={link}
            className="hidden sm:flex items-center gap-2 text-xs tracking-widest uppercase text-brand-gray-600 hover:text-brand-black transition-colors"
          >
            View All <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {loading
            ? skeletons.map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="skeleton aspect-[3/4] mb-3" />
                  <div className="skeleton h-4 w-3/4 mb-2" />
                  <div className="skeleton h-4 w-1/2" />
                </div>
              ))
            : products.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>

        {!loading && products.length === 0 && (
          <div className="text-center py-12 text-brand-gray-400">
            <Package size={40} className="mx-auto mb-4 opacity-30" />
            <p>Products coming soon. Run the seed script to load demo products.</p>
          </div>
        )}

        <div className="sm:hidden text-center mt-8">
          <Link to={link} className="btn-outline">
            View All <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
};

// ─── HomePage ─────────────────────────────────────────────────────────────
const HomePage = () => {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <ProductSection
        title="New Arrivals"
        subtitle="Just Landed"
        queryParams="isNewArrival=true&sort=newest"
        link="/products?isNewArrival=true"
      />
      <OffersBanner />
      <ProductSection
        title="Best Sellers"
        subtitle="Most Loved"
        queryParams="isBestSeller=true&sort=bestselling"
        link="/products?isBestSeller=true"
      />
      <WhyUsSection />
    </>
  );
};

export default HomePage;
