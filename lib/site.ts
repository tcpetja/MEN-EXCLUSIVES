/**
 * Company details, taken from the Men Exclusive company profile and brand
 * guidelines. Opening hours are not stated in either document: confirm them.
 */
export const SITE = {
  name: "Men Exclusive",
  tagline: "Dress to Impress",
  promise: "Tailored for the Modern Gentleman",
  description:
    "Men Exclusive crafts suits that blend timeless elegance with modern style: ready-to-wear and bespoke tailoring, personalised styling and fittings in Johannesburg.",
  locale: "en-ZA",
  currency: "ZAR",
  timeZoneName: "Johannesburg time",
  atelier: {
    name: "Men Exclusive",
    street: "98 Helen Joseph Street",
    city: "Johannesburg, Gauteng, 2000",
    hours: "Monday to Saturday, 10:00 to 18:00",
    phone: "+27 63 051 2118",
    phoneHref: "tel:+27630512118",
    email: "atmenexclusive4@gmail.com",
  },
  founder: { name: "Henock W", role: "Founder of Men Exclusive" },
} as const;

export const NAV = [
  { href: "/collection", label: "Collection" },
  { href: "/bespoke", label: "Bespoke" },
  { href: "/about", label: "About" },
  { href: "/book", label: "Book a Fitting" },
] as const;
