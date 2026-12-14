import { MessageCircle } from "lucide-react";

export function WhatsAppButton({ number }: { number: string }) {
  const digits = number.replace(/\D/g, "");
  if (!/^[1-9]\d{7,14}$/.test(digits)) return null;
  return (
    <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid size-13 place-items-center rounded-full border-2 border-ink bg-sun text-ink shadow-hard transition-transform hover:-translate-y-1">
      <MessageCircle />
    </a>
  );
}
