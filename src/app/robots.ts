import { origin as baseUrl } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/sales",
        "/portal",
        "/api/",
        "/login",
        "/register",
        "/activate",
        "/forgot-password",
        "/pricing/download",
        "/blog/preview",
        "/portfolio/preview",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
