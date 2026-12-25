"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Hero3DGlassStage } from "@/components/sections/Hero3DGlassStage";
import { Hero2DBackground } from "@/components/sections/Hero2DBackground";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { CONTACT_DEFAULTS, toTelHref } from "@/config/contacts";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type HeroSlide = {
  badge: string;
  title: string;
  tagline?: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  secondaryText: string;
  secondaryHref: string;
  cardTitle: string;
  cardItems: string[];
};

function buildSlides(
  businessPhone: string = CONTACT_DEFAULTS.businessPhone,
  email: string = CONTACT_DEFAULTS.email,
  supportEmail: string = CONTACT_DEFAULTS.supportEmail,
): HeroSlide[] {
  const telHref = toTelHref(businessPhone) || toTelHref(CONTACT_DEFAULTS.businessPhone);
  return [
  {
    badge: "IT SERVICES · NOIDA, INDIA",
    title: "Web Development & IT Services for Growing Businesses",
    tagline: "We don't just build websites. We build businesses.",
    subtitle:
      "This is the best time to move your traditional business to digital. Websites, mobile apps, UI/UX, cloud, and AI automation.",
    ctaText: "Get Free Quote",
    ctaHref: "/#footer-contact",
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
    ctaHref: "/work",
    secondaryText: "Get Free Quote",
    secondaryHref: "/#footer-contact",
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
    secondaryHref: "/#footer-contact",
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
    secondaryText: `Call ${businessPhone}`,
    secondaryHref: telHref,
    cardTitle: "Reach WebSpark360",
    cardItems: [
      email,
      supportEmail,
      `${businessPhone} (Business & WhatsApp)`,
      "Noida, Uttar Pradesh, India",
    ],
  },
];
}

const SLIDE_INTERVAL_MS = 5500;
const REDUCED_INTERVAL_MS = 8000;

function SlideContent({
  slide,
  isFirst,
  isClone = false,
}: {
  slide: HeroSlide;
  isFirst: boolean;
  isClone?: boolean;
}) {
  const HeadingTag = isClone ? "p" : isFirst ? "h1" : "h2";
  return (
    <div className="grid w-full items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
          {slide.badge}
        </p>
        <HeadingTag className="mt-3 max-w-[18ch] headline text-white">
          {slide.title}
        </HeadingTag>
        {slide.tagline && (
          <p className="mt-3 text-lg font-semibold text-sky-300 sm:text-xl">
            {slide.tagline}
          </p>
        )}
        <p className="mt-3 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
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
            {slide.secondaryHref.startsWith("tel:") ? (
              <TrackedLink
                event="phone_click"
                location="hero"
                contactType="business"
                href={slide.secondaryHref}
              >
                {slide.secondaryText}
              </TrackedLink>
            ) : (
              <Link href={slide.secondaryHref}>{slide.secondaryText}</Link>
            )}
          </Button>
        </div>
      </div>

      {/* Right Slide Visual Card */}
      <div className="lg:col-span-5">
        {isFirst ? (
          <Hero3DGlassStage />
        ) : (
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
        )}
      </div>
    </div>
  );
}

export function Hero({
  businessPhone = CONTACT_DEFAULTS.businessPhone,
  email = CONTACT_DEFAULTS.email,
  supportEmail = CONTACT_DEFAULTS.supportEmail,
}: {
  businessPhone?: string;
  email?: string;
  supportEmail?: string;
} = {}) {
  const slides = buildSlides(businessPhone, email, supportEmail);
  const [trackIndex, setTrackIndex] = useState(0);
  const [enableTransition, setEnableTransition] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isInView, setIsInView] = useState(true);
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const isPaused = isHovered || isFocused || !isTabVisible || !isInView;
  const activeSlideIndex = trackIndex % slides.length;
  const intervalMs = reducedMotion ? REDUCED_INTERVAL_MS : SLIDE_INTERVAL_MS;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      if (reducedMotion) {
        setTrackIndex((prev) => (prev + 1) % slides.length);
      } else {
        setEnableTransition(true);
        setTrackIndex((prev) => prev + 1);
      }
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPaused, reducedMotion, intervalMs, slides.length]);

  function handleTransitionEnd() {
    if (!reducedMotion && trackIndex >= slides.length) {
      setEnableTransition(false);
      setTrackIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setEnableTransition(true);
        });
      });
    }
  }

  function handlePointerEnter() {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    setIsHovered(true);
  }

  function handlePointerLeave() {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 1000);
  }

  function goToSlide(idx: number) {
    setEnableTransition(true);
    setTrackIndex(idx);
  }

  const extendedSlides = [...slides, slides[0]];

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="WebSpark360 highlights"
      className="relative overflow-hidden border-b border-border bg-footer-bg py-12 text-white lg:py-16"
      onMouseEnter={handlePointerEnter}
      onMouseLeave={handlePointerLeave}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      <Hero2DBackground />
      <div className="wrap relative z-10">
        {reducedMotion ? (
          <div className="relative min-h-[420px] lg:min-h-[380px]">
            {slides.map((s, idx) => (
              <div
                key={s.badge}
                aria-hidden={activeSlideIndex !== idx}
                className={`transition-opacity duration-500 ${
                  activeSlideIndex === idx
                    ? "relative z-10 opacity-100"
                    : "pointer-events-none absolute inset-0 z-0 opacity-0"
                }`}
              >
                <SlideContent slide={s} isFirst={idx === 0} />
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden">
            <div
              onTransitionEnd={handleTransitionEnd}
              className={`flex min-h-[420px] items-center lg:min-h-[380px] ${
                enableTransition ? "transition-transform duration-500 ease-out" : ""
              }`}
              style={{ transform: `translateX(-${trackIndex * 100}%)` }}
            >
              {extendedSlides.map((s, idx) => (
                <div
                  key={`${s.badge}-${idx}`}
                  aria-hidden={idx !== trackIndex}
                  className="w-full shrink-0"
                >
                  <SlideContent
                    slide={s}
                    isFirst={idx === 0}
                    isClone={idx === slides.length}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Thin Progress Segment Indicators */}
        <div
          role="tablist"
          aria-label="Hero slides"
          className="mt-10 flex items-center gap-3 border-t border-white/10 pt-5"
        >
          {slides.map((s, i) => {
            const isCurrent = i === activeSlideIndex;
            const isCompleted = i < activeSlideIndex;
            return (
              <button
                key={s.badge}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Slide ${i + 1}: ${s.badge}`}
                onClick={() => goToSlide(i)}
                className="group flex h-6 items-center focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="relative block h-1 w-12 overflow-hidden rounded-full bg-white/20 sm:w-16">
                  {isCompleted && (
                    <span className="absolute inset-0 bg-white/45" />
                  )}
                  {isCurrent && (
                    <span
                      key={`hero-seg-${activeSlideIndex}-${isPaused ? "p" : "r"}-${reducedMotion ? "rm" : "full"}`}
                      className="absolute inset-0 origin-left bg-primary"
                      style={
                        isPaused
                          ? { transform: "scaleX(1)" }
                          : { animation: `planProgress ${intervalMs}ms linear forwards` }
                      }
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
