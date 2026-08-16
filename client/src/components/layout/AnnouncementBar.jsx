import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';

const AnnouncementBar = () => {
  const [message, setMessage] = useState('');
  const [show, setShow] = useState(true);

  useEffect(() => {
    api.get('/settings').then(({ data }) => {
      const s = data.data?.settings;
      if (s?.showAnnouncementBar && s?.announcementBar) {
        setMessage(s.announcementBar);
      }
    }).catch(() => {
      setMessage('Free shipping on orders above ₹999');
    });
  }, []);

  if (!show || !message) return null;

  return (
    <div className="bg-brand-black text-brand-gold text-center text-xs tracking-[0.12em] uppercase py-2.5 px-10 relative">
      {message}
      <button
        onClick={() => setShow(false)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gold/60 hover:text-brand-gold transition-colors"
        aria-label="Close announcement"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default AnnouncementBar;
