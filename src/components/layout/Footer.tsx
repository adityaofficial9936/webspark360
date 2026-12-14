import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t-2 border-ink bg-navy text-cream">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3 font-heading text-xl font-bold text-cream">
              <Image
                src="/logo/webspark360-logo.png"
                alt="WebSpark360 logo"
                width={38}
                height={38}
                className="h-9 w-9 rounded-[10px] border-2 border-cream object-cover"
              />
              <span>WebSpark360</span>
            </Link>
            <p className="text-sm leading-relaxed text-cream/80">
              Websites, mobile apps, cloud systems, and AI automation—built fast and managed transparently.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-sun">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/about" className="hover:text-sun transition-colors">About Us</Link></li>
              <li><Link href="/pricing" className="hover:text-sun transition-colors">Pricing</Link></li>
              <li><Link href="/portfolio" className="hover:text-sun transition-colors">Portfolio</Link></li>
              <li><Link href="/blog" className="hover:text-sun transition-colors">Blog</Link></li>
              <li><Link href="/contact" className="hover:text-sun transition-colors">Get a Free Quote</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-sun">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/services/website-development" className="hover:text-sun transition-colors">Website Development</Link></li>
              <li><Link href="/services/mobile-app-development" className="hover:text-sun transition-colors">Mobile Apps</Link></li>
              <li><Link href="/services/ui-ux-design" className="hover:text-sun transition-colors">UI/UX Design</Link></li>
              <li><Link href="/services/cloud-services" className="hover:text-sun transition-colors">Cloud Services</Link></li>
              <li><Link href="/services/ai-and-automation" className="hover:text-sun transition-colors">AI &amp; Automation</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-sun">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-coral shrink-0" />
                <a href="mailto:hello@webspark360.com" className="hover:text-sun transition-colors">
                  hello@webspark360.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-coral shrink-0" />
                <a href="tel:+919876543210" className="hover:text-sun transition-colors">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-coral shrink-0 mt-0.5" />
                <span>India &amp; Global Remote</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-cream/20 pt-8 text-xs text-cream/70 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} WebSpark360. All rights reserved.</p>
          <div className="flex flex-wrap gap-6">
            <Link href="/privacy-policy" className="hover:text-sun transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-sun transition-colors">Terms of Service</Link>
            <Link href="/refund-policy" className="hover:text-sun transition-colors">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
