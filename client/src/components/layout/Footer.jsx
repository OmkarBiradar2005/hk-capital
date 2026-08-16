import { Link } from 'react-router-dom';
import { Globe, Share2, Tv, Camera, MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import Logo from '../../assets/hk-logo.jpeg';
import { openWhatsAppGeneral } from '../../utils/whatsapp';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-black text-brand-gray-300">
      {/* ─── Main Footer ────────────────────────────────────── */}
      <div className="container-main py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-4 flex items-center gap-3">
              <img src={Logo} alt="HK Capital logo" className="w-12 h-12 md:w-16 md:h-16 object-contain" />
              <div>
                <span className="font-heading text-3xl text-white">HK <span className="gold-text">Capital</span></span>
                <p className="text-brand-gray-500 text-xs tracking-widest uppercase mt-1">Premium Clothing</p>
              </div>
            </Link>
            <p className="text-brand-gray-400 text-sm leading-relaxed mb-6 max-w-xs">
              Style that defines you. Discover premium fashion for men and women — crafted with quality, designed with purpose.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-4">
              {[
                { icon: Camera, href: '#', label: 'Instagram' },
                { icon: Share2, href: '#', label: 'Facebook' },
                { icon: Globe, href: '#', label: 'Twitter' },
                { icon: Tv, href: '#', label: 'YouTube' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 border border-brand-gray-700 flex items-center justify-center text-brand-gray-400 hover:text-brand-gold hover:border-brand-gold transition-all duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h4 className="text-white text-xs tracking-[0.15em] uppercase font-medium mb-5">Shop</h4>
            <ul className="space-y-3">
              {[
                { label: "Men's Clothing", to: "/category/men" },
                { label: "Women's Clothing", to: "/category/women" },
                { label: "Men's Shoes", to: "/category/men/mens-shoes" },
                { label: "Women's Shoes", to: "/category/women/womens-shoes" },
                { label: "New Arrivals", to: "/products?isNewArrival=true" },
                { label: "Sale", to: "/products?discount=true" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-brand-gray-400 hover:text-brand-gold text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service Column */}
          <div>
            <h4 className="text-white text-xs tracking-[0.15em] uppercase font-medium mb-5">Help</h4>
            <ul className="space-y-3">
              {[
                { label: "Contact Us", to: "#contact" },
                { label: "Shipping Info", to: "#shipping" },
                { label: "Returns", to: "#returns" },
                { label: "FAQ", to: "#faq" },
                { label: "About Us", to: "#about" },
                { label: "Privacy Policy", to: "#privacy" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-brand-gray-400 hover:text-brand-gold text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="text-white text-xs tracking-[0.15em] uppercase font-medium mb-5">Contact</h4>
            <ul className="space-y-4">
              <li>
                <a
                  href={`https://wa.me/919067992759`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-brand-gray-400 hover:text-brand-gold transition-colors text-left"
                >
                  <MessageCircle size={16} className="mt-0.5 flex-shrink-0 text-brand-gold" />
                  <span className="text-sm">Chat on WhatsApp</span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={16} className="mt-0.5 flex-shrink-0 text-brand-gold" />
                <span className="text-sm text-brand-gray-400">9067992759</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={16} className="mt-0.5 flex-shrink-0 text-brand-gold" />
                <a href="mailto:hkofficial@gmail.com" className="text-sm text-brand-gray-400 hover:text-brand-gold">hkofficial@gmail.com</a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 flex-shrink-0 text-brand-gold" />
                <span className="text-sm text-brand-gray-400">Pune, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ─── Bottom Bar ─────────────────────────────────────── */}
      <div className="border-t border-brand-gray-800">
        <div className="container-main py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-brand-gray-500 text-xs">
            © {currentYear} HK Capital Premium Clothing. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="#terms" className="text-brand-gray-500 hover:text-brand-gray-300 text-xs transition-colors">
              Terms & Conditions
            </Link>
            <Link to="#privacy" className="text-brand-gray-500 hover:text-brand-gray-300 text-xs transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
