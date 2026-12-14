"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ServiceLink = { slug: string; title: string };

export function Navbar({ services }: { services: ServiceLink[] }) {
  const mobile = useRef<HTMLDialogElement>(null);
  const dropdown = useRef<HTMLDetailsElement>(null);
  const links = ["Pricing", "Portfolio", "Blog", "About", "Contact", "Login"].map(label =>
    <Link key={label} href={`/${label.toLowerCase()}`} className="flex min-h-11 items-center hover:underline">{label}</Link>
  );
  const quote = <Button asChild><Link href="/contact">Get a Free Quote</Link></Button>;
  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-cream">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3 font-heading text-2xl font-bold">
          <Image src="/logo/webspark360-logo.png" alt="" width={44} height={44} className="rounded-input" preload />
          WebSpark360
        </Link>
        <nav className="hidden items-center gap-5 text-sm font-semibold lg:flex xl:gap-8" aria-label="Main">
          <details ref={dropdown} className="relative"
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }}
            onKeyDown={event => {
              if (event.key === "Escape") {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}>
            <summary className="flex min-h-11 cursor-pointer items-center gap-1">Services <ChevronDown size={16} /></summary>
            <div className="absolute top-full max-h-[70dvh] w-64 overflow-auto rounded-card border-2 border-ink bg-white p-2 shadow-hard"
              onClick={() => { if (dropdown.current) dropdown.current.open = false; }}>
              {services.map(({slug,title}) => <Link className="flex min-h-11 items-center px-3 hover:bg-sun" key={slug} href={`/services/${slug}`}>{title}</Link>)}
              <Link className="flex min-h-11 items-center px-3 font-bold hover:bg-sun" href="/services">View all services →</Link>
            </div>
          </details>
          {links}
          {quote}
        </nav>
        <Button className="lg:hidden" size="icon" variant="secondary" aria-label="Open navigation"
          onClick={() => mobile.current?.showModal()}><Menu /></Button>
        <dialog ref={mobile} aria-label="Navigation" className="fixed inset-0 h-dvh max-h-none w-full max-w-none bg-cream p-6 text-ink"
          onClick={event => { if ((event.target as Element).closest("a,button")) mobile.current?.close(); }}>
          <Button className="ml-auto flex" size="icon" variant="secondary" aria-label="Close navigation"><X /></Button>
          <nav className="flex flex-col gap-3 font-heading text-2xl font-bold">
            <Link className="flex min-h-11 items-center" href="/services">Services</Link>
            {links}
            {quote}
          </nav>
        </dialog>
      </div>
    </header>
  );
}
