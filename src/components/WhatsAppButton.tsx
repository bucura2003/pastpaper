import { MessageCircle } from "lucide-react";
export default function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
      target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-20 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg md:bottom-6 md:right-6"
    >
      <MessageCircle />
    </a>
  );
}
