"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const SLIDES = [
  {
    badge: "IT SERVICES · NOIDA, INDIA",
    title: "We don't just build websites. We build businesses.",
    subtitle:
      "This is the best time to move your traditional business to digital. Websites, mobile apps, UI/UX, cloud, and AI automation.",
    ctaText: "Get Free Quote",
    ctaHref: "/contact",
    secondaryText: "Explore Services",
    secondaryHref: "/services",
    cardTitle: "Services We Deliver",
    cardItems: [
      "Website & Custom Software Development",
      "Mobile Apps (iOS & Android)",
      "UI/UX Design & Technical SEO",
      "AI Chatbots, CRM & Cloud Services",
    ],
  },
  {
    badge: "PROVEN TRACK RECORD",
    title: "50+ Projects Delivered for Growing Businesses.",
    subtitle:
      "30+ happy customers across retail, manufacturing, engineering, and healthcare—built with structured timelines and transparent pricing.",
    ctaText: "View Our Work",
    ctaHref: "/portfolio",
    secondaryText: "Get Free Quote",
    secondaryHref: "/contact",
    cardTitle: "Delivery Highlights",
    cardItems: [
      "50+ Projects delivered successfully",
      "30+ Happy customers",
      "Dedicated Noida engineering team",
      "Source code handover on completion",
    ],
  },
  {
    badge: "TRANSPARENT PACKAGES",
    title: "Clear One-Time Plans Built for Every Stage.",
    subtitle:
      "From single-page Starter sites to custom Elite CRM applications—choose a package with clear deliverables and post-launch support.",
    ctaText: "View Plans",
    ctaHref: "/pricing",
    secondaryText: "Get Free Quote",
    secondaryHref: "/contact",
    cardTitle: "Website Plans (INR)",
    cardItems: [
      "Starter — ₹7,999 (5–7 working days)",
      "Professional — ₹13,999 (Most Popular)",
      "Premium — ₹22,999+ (CMS & Admin)",
      "Elite — ₹34,999+ (Custom CRM & Apps)",
    ],
  },
  {
    badge: "DIRECT SUPPORT · NOIDA",
    title: "One Team from Discovery to Deployment.",
    subtitle:
      "We handle UI/UX, development, DNS, SSL, and Hostinger/cloud deployment—with 40/30/30 milestone clarity.",
    ctaText: "Contact Us",
    ctaHref: "/contact",
    secondaryText: "Call +91 99367 06276",
    secondaryHref: "tel:+919936706276",
    cardTitle: "Reach WebSpark360",
    cardItems: [
      "hello@webspark360.com",
      "support@webspark360.com",
      "+91 99367 06276 (Call & WhatsApp)",
      "Noida, Uttar Pradesh, India",
    ],
  },
];

export function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || paused) return;

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <section
      className="border-b border-border bg-footer-bg py-12 text-white lg:py-16"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="wrap">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Badge variant="dark">{slide.badge}</Badge>
            <h1 className="mt-4 max-w-[18ch] headline text-white">
              {slide.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              {slide.subtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href={slide.ctaHref}>
                  {slide.ctaText}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="ghost-on-dark" size="lg" asChild>
                <Link href={slide.secondaryHref}>{slide.secondaryText}</Link>
              </Button>
            </div>
          </div>

          {/* Right Slide Visual Card */}
          <div className="lg:col-span-5">
            <div className="rounded-card border border-white/15 bg-white/5 p-6 shadow-lg backdrop-blur">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                {slide.cardTitle}
              </p>
              <ul className="mt-4 space-y-3">
                {slide.cardItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Carousel Controls & Pagination Dots */}
        <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-5">
          <div className="flex items-center gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.badge}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? "w-8 bg-accent" : "w-2.5 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-white/20 text-white hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-btn border border-white/20 text-white hover:bg-white/10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
