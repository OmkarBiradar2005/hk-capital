import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <p className="text-brand-gold text-xs tracking-[0.3em] uppercase mb-4">404</p>
    <h1 className="font-heading text-5xl text-brand-black mb-4">Page Not Found</h1>
    <p className="text-brand-gray-500 mb-8 max-w-md">
      The page you're looking for doesn't exist or has been moved.
    </p>
    <Link to="/" className="btn-primary flex items-center gap-2">
      <ArrowLeft size={16} /> Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
