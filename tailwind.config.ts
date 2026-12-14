import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        white: "#FFFFFF",
        ink: "#111111",
        coral: "#E8694A",
        "coral-dark": "#C94F32",
        sun: "#EBBD6C",
        cream: "#FFF7E6",
        navy: "#1E2A4A",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-fredoka)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        hard: "4px 4px 0 #111111",
        "hard-lg": "6px 6px 0 #111111",
      },
      borderRadius: {
        input: "12px",
        card: "16px",
      },
    },
  },
  plugins: [],
};

export default config;
