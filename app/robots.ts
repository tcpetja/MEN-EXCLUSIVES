import type { MetadataRoute } from "next";

/**
 * Pre-launch: keep the whole site out of search engines while prices, hours
 * and bookings are placeholders. Delete this file (and the `robots` line in
 * app/layout.tsx) when the site is ready to be found.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
