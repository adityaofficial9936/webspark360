"use client";

import { useState, type ReactNode } from "react";
import { Monitor, Code2, Smartphone, Cloud, Database } from "lucide-react";

interface TechItem {
  name: string;
  logo: ReactNode;
}

const BadgeLogo = ({
  bg,
  text,
  fg = "#FFFFFF",
  rounded = "10",
}: {
  bg: string;
  text: string;
  fg?: string;
  rounded?: string;
}) => (
  <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
    <rect x="6" y="6" width="36" height="36" rx={rounded} fill={bg} />
    <text
      x="24"
      y="28"
      textAnchor="middle"
      fill={fg}
      fontSize={text.length > 3 ? "11" : "14"}
      fontWeight="700"
      fontFamily="system-ui, sans-serif"
    >
      {text}
    </text>
  </svg>
);

const TABS: Array<{
  key: "Frontend" | "Backend" | "Mobile App" | "Cloud & DevOps" | "Databases";
  icon: typeof Monitor;
  items: TechItem[];
}> = [
  {
    key: "Frontend",
    icon: Monitor,
    items: [
      {
        name: "React.js",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <circle cx="24" cy="24" r="4" fill="#61DAFB" />
            <ellipse cx="24" cy="24" rx="19" ry="7.5" stroke="#61DAFB" strokeWidth="2.2" />
            <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" stroke="#61DAFB" strokeWidth="2.2" />
            <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)" stroke="#61DAFB" strokeWidth="2.2" />
          </svg>
        ),
      },
      {
        name: "Angular",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M24 6L40 12L37.5 34L24 42L10.5 34L8 12L24 6Z" fill="#DD0031" />
            <path d="M24 6V42L37.5 34L40 12L24 6Z" fill="#C3002F" />
            <path d="M24 13L15.5 32H19L20.8 27.8H27.2L29 32H32.5L24 13ZM22 24.8L24 20L26 24.8H22Z" fill="#FFFFFF" />
          </svg>
        ),
      },
      {
        name: "Vue.js",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M6 10H14L24 27L34 10H42L24 40L6 10Z" fill="#41B883" />
            <path d="M14 10H20.5L24 16L27.5 10H34L24 27L14 10Z" fill="#35495E" />
          </svg>
        ),
      },
      {
        name: "Next.js",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <circle cx="24" cy="24" r="19" fill="#FFFFFF" />
            <path d="M17 32V16L33 34" stroke="#0B1220" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M31 16V26" stroke="#0B1220" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        name: "CSS3",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M9 7H39L36.2 37L24 41L11.8 37L9 7Z" fill="#1572B6" />
            <path d="M24 10V37.8L33.5 35L35.7 10H24Z" fill="#33A9DC" />
            <path d="M16 16H32L31.4 21H22.5L22.8 24H31L30 33L24 35L18 33L17.6 29H21.5L21.8 31L24 31.8L26.2 31L26.6 27.5H18.5L17.8 21H16.5L16 16Z" fill="#FFFFFF" />
          </svg>
        ),
      },
      {
        name: "HTML5",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M9 7H39L36.2 37L24 41L11.8 37L9 7Z" fill="#E34F26" />
            <path d="M24 10V37.8L33.5 35L35.7 10H24Z" fill="#EF652A" />
            <path d="M16 16H32L31.4 21H20.5L21 25H31L30 33L24 35L18 33L17.6 29H21.5L21.8 31L24 31.8L26.2 31L26.6 28H17.2L16 16Z" fill="#FFFFFF" />
          </svg>
        ),
      },
      {
        name: "Tailwind CSS",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M24 14C18.5 14 15 16.8 13.8 22.2C15.8 19.6 18 18.6 20.6 19.2C22.1 19.6 23.2 20.7 24.4 21.9C26.4 23.9 28.7 26.2 33.8 26.2C39.3 26.2 42.8 23.4 44 18C42 20.6 39.8 21.6 37.2 21C35.7 20.6 34.6 19.5 33.4 18.3C31.4 16.3 29.1 14 24 14ZM14.2 26.2C8.7 26.2 5.2 29 4 34.4C6 31.8 8.2 30.8 10.8 31.4C12.3 31.8 13.4 32.9 14.6 34.1C16.6 36.1 18.9 38.4 24 38.4C29.5 38.4 33 35.6 34.2 30.2C32.2 32.8 30 33.8 27.4 33.2C25.9 32.8 24.8 31.7 23.6 30.5C21.6 28.5 19.3 26.2 14.2 26.2Z" fill="#38BDF8" />
          </svg>
        ),
      },
    ],
  },
  {
    key: "Backend",
    icon: Code2,
    items: [
      {
        name: "Node.js",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M24 5L40 14.5V33.5L24 43L8 33.5V14.5L24 5Z" fill="#339933" />
            <path d="M24 15V33M18 19L24 15L30 19" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ),
      },
      { name: "Express.js", logo: <BadgeLogo bg="#1E293B" text="ex" /> },
      { name: "Java", logo: <BadgeLogo bg="#EA580C" text="Java" /> },
      {
        name: "Python",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M24 7C17 7 17.5 10.2 17.5 10.2V14H24.5V15.5H14.5C14.5 15.5 9 14.9 9 22.5C9 30.1 13.8 29.8 13.8 29.8H16.8V26C16.8 26 16.6 21.2 21.5 21.2H27.5C27.5 21.2 31.5 21.3 31.5 17.3V11.2C31.5 11.2 32.1 7 24 7Z" fill="#3776AB" />
            <path d="M24 41C31 41 30.5 37.8 30.5 37.8V34H23.5V32.5H33.5C33.5 32.5 39 33.1 39 25.5C39 17.9 34.2 18.2 34.2 18.2H31.2V22C31.2 22 31.4 26.8 26.5 26.8H20.5C20.5 26.8 16.5 26.7 16.5 30.7V36.8C16.5 36.8 15.9 41 24 41Z" fill="#FFD43B" />
          </svg>
        ),
      },
      { name: "PHP", logo: <BadgeLogo bg="#777BB4" text="php" rounded="18" /> },
      { name: "Django", logo: <BadgeLogo bg="#092E20" text="dj" /> },
      { name: "Ruby", logo: <BadgeLogo bg="#CC342D" text="R" /> },
      { name: "Rust", logo: <BadgeLogo bg="#FFFFFF" fg="#0B1220" text="R" rounded="18" /> },
      { name: "Go", logo: <BadgeLogo bg="#00ADD8" text="GO" /> },
      { name: ".NET Core", logo: <BadgeLogo bg="#512BD4" text=".NET" rounded="18" /> },
      { name: "C#", logo: <BadgeLogo bg="#68217A" text="C#" /> },
    ],
  },
  {
    key: "Mobile App",
    icon: Smartphone,
    items: [
      {
        name: "Swift",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <rect x="6" y="6" width="36" height="36" rx="9" fill="#F05138" />
            <path d="M32 30C27 33.5 19.5 32.5 14 26.5C19 28.5 24 27.5 27.5 24.5C23 22 19 18 17 14C21.5 17 26.5 19.5 31 20.5C30 16.5 28 13 25 10.5C32 13.5 36.5 21.5 33.5 28.5L36 33L32 30Z" fill="#FFFFFF" />
          </svg>
        ),
      },
      { name: "Objective-C", logo: <BadgeLogo bg="#1E293B" text="OBJC" rounded="18" /> },
      {
        name: "Kotlin",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M8 8H40L24 24L40 40H8V8Z" fill="#7F52FF" />
            <path d="M8 8H24L8 24V8Z" fill="#E44857" />
          </svg>
        ),
      },
      { name: "Java", logo: <BadgeLogo bg="#EA580C" text="Java" /> },
      {
        name: "Flutter",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M27 8L11 24L16 29L37 8H27Z" fill="#54C5F8" />
            <path d="M27 23L19 31L27 39H37L29 31L37 23H27Z" fill="#01579B" />
          </svg>
        ),
      },
      {
        name: "React Native",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <circle cx="24" cy="24" r="4" fill="#61DAFB" />
            <ellipse cx="24" cy="24" rx="19" ry="7.5" stroke="#61DAFB" strokeWidth="2.2" />
            <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)" stroke="#61DAFB" strokeWidth="2.2" />
            <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)" stroke="#61DAFB" strokeWidth="2.2" />
          </svg>
        ),
      },
      { name: "Xamarin", logo: <BadgeLogo bg="#3498DB" text="X" /> },
    ],
  },
  {
    key: "Cloud & DevOps",
    icon: Cloud,
    items: [
      { name: "AWS", logo: <BadgeLogo bg="#232F3E" fg="#FF9900" text="AWS" /> },
      { name: "Kubernetes", logo: <BadgeLogo bg="#326CE5" text="K8s" rounded="18" /> },
      { name: "Terraform", logo: <BadgeLogo bg="#7B42BC" text="TF" /> },
      { name: "Jenkins", logo: <BadgeLogo bg="#D33833" text="JK" rounded="18" /> },
      {
        name: "GitHub Actions",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <circle cx="24" cy="24" r="18" fill="#2088FF" />
            <path d="M18 24L22 28L30 20" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ),
      },
      { name: "GitLab CI/CD", logo: <BadgeLogo bg="#FC6D26" text="GL" /> },
    ],
  },
  {
    key: "Databases",
    icon: Database,
    items: [
      { name: "MySQL", logo: <BadgeLogo bg="#00758F" text="MySQL" /> },
      {
        name: "PostgreSQL",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <ellipse cx="24" cy="14" rx="14" ry="5.5" fill="#336791" stroke="#93C5FD" strokeWidth="1.8" />
            <path d="M10 14V24C10 27 16.3 29.5 24 29.5C31.7 29.5 38 27 38 24V14" fill="#336791" stroke="#93C5FD" strokeWidth="1.8" />
            <path d="M10 24V34C10 37 16.3 39.5 24 39.5C31.7 39.5 38 37 38 34V24" fill="#336791" stroke="#93C5FD" strokeWidth="1.8" />
          </svg>
        ),
      },
      { name: "SQL Server", logo: <BadgeLogo bg="#CC2927" text="SQL" /> },
      {
        name: "MongoDB",
        logo: (
          <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
            <path d="M24 7C24 7 34 17 34 27C34 33.5 29.5 38.5 24 41C18.5 38.5 14 33.5 14 27C14 17 24 7 24 7Z" fill="#47A248" />
            <path d="M24 15V41" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ),
      },
      { name: "DynamoDB", logo: <BadgeLogo bg="#4053D6" text="DDB" /> },
    ],
  },
];

export function TechStackTabs() {
  const [active, setActive] = useState<(typeof TABS)[number]["key"]>("Frontend");
  const currentTab = TABS.find((t) => t.key === active) ?? TABS[0];

  return (
    <div className="space-y-10">
      {/* Category tabs with icon above label */}
      <div
        role="tablist"
        aria-label="Technology categories"
        className="mx-auto grid max-w-3xl grid-cols-2 border-b border-white/15 sm:grid-cols-5"
      >
        {TABS.map(({ key, icon: Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onMouseEnter={() => setActive(key)}
              onFocus={() => setActive(key)}
              onClick={() => setActive(key)}
              className={`flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-2 border-b-2 px-3 py-3 text-xs font-semibold transition-all duration-150 sm:text-sm ${
                isActive
                  ? "border-b-[#3B82F6] bg-white/[0.08] text-white"
                  : "border-b-transparent text-white/70 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
              <span>{key}</span>
            </button>
          );
        })}
      </div>

      {/* Technology icons 5-column grid */}
      <div
        role="tabpanel"
        className="mx-auto grid max-w-4xl grid-cols-2 justify-items-center gap-x-8 gap-y-8 sm:grid-cols-3 md:grid-cols-5"
      >
        {currentTab.items.map((tech) => (
          <div
            key={tech.name}
            className="flex w-28 flex-col items-center gap-3 text-center transition-transform duration-200 hover:-translate-y-1"
          >
            <div className="flex h-14 w-14 items-center justify-center">
              {tech.logo}
            </div>
            <span className="text-sm font-medium text-white/90">
              {tech.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
