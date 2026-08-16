import { MessageCircle } from 'lucide-react';
import { openWhatsAppGeneral } from '../../utils/whatsapp';

const FloatingWhatsApp = () => {
  return (
    <button
      onClick={openWhatsAppGeneral}
      id="floating-whatsapp-btn"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg hover:bg-[#20BA5A] hover:scale-110 transition-all duration-200 active:scale-95"
      title="Chat with us on WhatsApp"
    >
      <MessageCircle size={26} fill="white" strokeWidth={0} />
    </button>
  );
};

export default FloatingWhatsApp;
