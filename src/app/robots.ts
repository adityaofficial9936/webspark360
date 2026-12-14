import { origin as baseUrl } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/portal",
        "/api/",
        "/login",
        "/register",
        "/forgot-password",
        "/pricing/download",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
