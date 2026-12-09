import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink(
        "Hello Getmo Homecare, I would like to speak with a pharmacist about my order.",
      )}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-[#1f8f5f] px-4 py-3 text-sm font-semibold text-white shadow-lift transition hover:bg-[#177a50] sm:bottom-6 sm:right-6"
      aria-label="Chat with a pharmacist on WhatsApp"
    >
      <MessageCircle className="size-5" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover:max-w-40 sm:inline">
        Chat with a pharmacist
      </span>
    </a>
  );
}
