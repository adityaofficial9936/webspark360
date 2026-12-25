import type { NextConfig } from "next";
import { LEGACY_SERVICE_REDIRECTS } from "./src/config/services";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@react-pdf/renderer"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 128, 256, 384, 540],
  },
  async redirects() {
    return LEGACY_SERVICE_REDIRECTS.map(({ source, destination }) => ({
      source,
      destination,
      permanent: true,
    }));
  },
  // Serve current prices even when an older PDF snapshot ships with a deployment,
  // and serve root /{INDEXNOW_KEY}.txt cleanly without route conflicts.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/docs/WebSpark360_Website_Plans.pdf",
          destination: "/pricing/download",
        },
        {
          source: "/:slug([a-zA-Z0-9-]{8,128})\\.txt",
          destination: "/api/indexnow-key/:slug",
        },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/logo/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/(.*)",
        has: [{ type: "host", value: "webspark360.vercel.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
