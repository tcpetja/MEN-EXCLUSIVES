import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/catalog/Catalog";
import { ProductGrid } from "@/components/catalog/ProductCard";
import Link from "next/link";
import { LOOKS, LOOKS_INTRO } from "@/lib/company";
import { PRODUCTS } from "@/lib/products";

export const metadata: Metadata = {
  title: "Ready-to-Wear Collection",
  description:
    "Our signature looks: British, Tuxedo and Italian. Executive two-piece suits, black tie tuxedos, double-breasted suits and the wedding collection, ready to wear in 21 sizes.",
};

export default function CollectionPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-gutter pt-14 pb-24 md:pt-20">
      <div className="grid gap-6 pb-12 md:grid-cols-[1fr_1.2fr] md:items-end">
        <h1 className="type-display text-display-lg">The Collection</h1>
        <p className="max-w-[58ch] text-body-lg text-ash">{LOOKS_INTRO}</p>
      </div>

      <section aria-labelledby="looks-heading" className="pb-14">
        <h2 id="looks-heading" className="type-label text-gold">
          Our Signature Looks
        </h2>
        <ul className="mt-5 grid gap-x-8 gap-y-8 md:grid-cols-3">
          {LOOKS.map((look) => (
            <li key={look.name} className="border-t border-gold pt-5">
              <h3 className="type-display text-display-sm text-chalk">{look.name}</h3>
              <p className="mt-1 text-body-sm font-semibold text-gold-hi">{look.motto}</p>
              <p className="mt-3 max-w-[46ch] text-body-sm text-ash">{look.text}</p>
              <Link
                href={`/collection?line=${look.line}`}
                scroll={false}
                className="link mt-2 inline-flex h-11 items-center text-body-sm"
              >
                See the {look.name} look
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* The full grid is the static fallback; filters apply once the URL is known. */}
      <Suspense fallback={<ProductGrid products={PRODUCTS} />}>
        <Catalog />
      </Suspense>
    </div>
  );
}
