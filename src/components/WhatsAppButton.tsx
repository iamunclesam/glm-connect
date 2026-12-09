import { MessageCircle } from "lucide-react";

export function formatWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppButton({
  whatsappNumber,
  message = "Hello Gospel Labour Ministry! I connected through GLM Connect and would love to say hello.",
  label = "Chat on WhatsApp",
  className = "",
}: {
  whatsappNumber: string;
  message?: string;
  label?: string;
  className?: string;
}) {
  const href = formatWhatsAppUrl(whatsappNumber, message);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#166534]/25 bg-[#F0FDF4] px-5 py-3 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#DCFCE7] ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

