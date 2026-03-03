import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/demos/", "/analytics/", "/settings/", "/billing/", "/api/"],
      },
    ],
    sitemap: "https://demokit.io/sitemap.xml",
  };
}
