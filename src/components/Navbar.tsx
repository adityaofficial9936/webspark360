"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, MessageCircle } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const links = ["Services", "Plans", "AI Chatbots", "How We Work", "Portfolio", "Contact"];
  return (
    <nav className="fixed top-0 w-full z-50 bg-slate/80 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-heading font-bold text-white text-xl">WEBSPARK360</Link>
        <div className="hidden md:flex gap-6 text-sm text-white/80">
          {links.map((l) => <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} className="hover:text-cyan">{l}</a>)}
        </div>
        <div className="flex items-center gap-3">
          <a href="#contact" className="hidden md:inline-block bg-orange text-white px-4 py-2 rounded-lg text-sm font-semibold">Get a Quote</a>
          <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`} target="_blank" className="text-cyan"><MessageCircle /></a>
          <button className="md:hidden text-white" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <div className="md:hidden bg-slate px-4 pb-4 flex flex-col gap-3 text-white/80">
          {links.map((l) => <a key={l} href={`#${l.toLowerCase().replace(/ /g, "-")}`} onClick={() => setOpen(false)}>{l}</a>)}
        </div>
      )}
    </nav>
  );
}
