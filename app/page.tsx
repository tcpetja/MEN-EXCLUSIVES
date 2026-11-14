import Image from "next/image";
import Link from "next/link";
import { HeroShowcase } from "@/components/hero/HeroShowcase";
import { ClothSwatch } from "@/components/suit/ClothSwatch";
import { CLOTHS } from "@/components/suit/config";
import { button } from "@/components/ui/button";
import { SERVICES } from "@/lib/booking";
import { ABOUT, DIRECTOR, LOOKS_INTRO, OFFERINGS, OFFER_INTRO, PROCESS, QUOTES } from "@/lib/company";
import { formatPrice } from "@/lib/format";
import { LINES, PRODUCT_IMAGE_SIZE, productImage } from "@/lib/products";
import { SITE } from "@/lib/site";

const LINE_COVERS: Record<string, string> = {
  executive: "executive-midnight",
  "black-tie": "tuxedo-shawl",
  "double-breasted": "double-breasted-camel",
  wedding: "wedding-ivory-linen",
};

const section = "mx-auto max-w-[1440px] px-gutter py-24 md:py-32";
const heading = "grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-end";

export default function Home() {
  return (
    <>
      <HeroShowcase />

      <section aria-labelledby="about-heading" className={section}>
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <h2 id="about-heading" className="type-label text-gold">
              About Men Exclusive
            </h2>
            <p className="type-display mt-5 max-w-[26ch] text-display-md font-semibold text-chalk">{ABOUT.lead}</p>
          </div>
          <div>
            <p className="max-w-[46ch] text-body-lg text-ash">{ABOUT.body[1]}</p>
            <Link href="/about" className={`${button.secondary} mt-8`}>
              Our Story &amp; Standard
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="offer-heading" className="border-t border-line bg-basalt">
        <div className={section}>
          <div className={heading}>
            <h2 id="offer-heading" className="type-display text-display-lg">
              What We Offer
            </h2>
            <p className="max-w-[58ch] text-body-lg text-ash">{OFFER_INTRO}</p>
          </div>
          <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {OFFERINGS.map((offer) => (
              <li key={offer.name} className="flex flex-col border-t border-gold pt-6">
                <h3 className="type-display text-display-sm text-chalk">{offer.name}</h3>
                <ul className="mt-4 grid gap-3 text-body-sm text-ash">
                  {offer.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {offer.href && (
                  <Link href={offer.href} className="link mt-auto flex h-11 items-end pt-5 text-body-sm">
                    {offer.action}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="looks-heading" className="border-t border-line">
        <div className={section}>
          <div className={heading}>
            <h2 id="looks-heading" className="type-display text-display-lg">
              Our Signature Looks
            </h2>
            <p className="max-w-[58ch] text-body-lg text-ash">{LOOKS_INTRO}</p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {LINES.map((line) => (
              <li key={line.id}>
                <Link href={`/collection?line=${line.id}`} className="group block">
                  <div className="overflow-hidden bg-basalt">
                    <Image
                      src={productImage(LINE_COVERS[line.id])}
                      alt=""
                      {...PRODUCT_IMAGE_SIZE}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      loading="lazy"
                      className="h-auto w-full transition-transform duration-[420ms] ease-cut group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="type-display mt-4 text-display-sm text-chalk group-hover:text-gold-hi">
                    {line.name}
                  </h3>
                  <p className="mt-1 max-w-[34ch] text-body-sm text-ash">{line.note}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cloth-heading" className="border-t border-line bg-basalt">
        <div className={section}>
          <div className={heading}>
            <h2 id="cloth-heading" className="type-display text-display-lg">
              Design Your Own Suit
            </h2>
            <p className="max-w-[58ch] text-body-lg text-ash">
              Start with the fabric: four cloths, each in four shades. Then set the lapel and the
              buttons, and watch the suit change as you decide.
            </p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {CLOTHS.map((cloth) => (
              <li key={cloth.id}>
                <Link href={`/bespoke?cloth=${cloth.id}`} className="group block">
                  <ClothSwatch
                    cloth={cloth.id}
                    color={cloth.shades[0].color}
                    pattern={cloth.shades[0].pattern}
                    pinked
                    className="aspect-[4/3] w-full group-hover:brightness-125"
                  />
                  <h3 className="type-display mt-4 text-display-sm text-chalk group-hover:text-gold-hi">
                    {cloth.name}
                  </h3>
                  <p className="mt-1 text-body-sm text-ash">
                    <span className="tabular">{cloth.weight}</span>, from{" "}
                    <span className="tabular">{formatPrice(cloth.fromPrice)}</span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/bespoke" className={`${button.primary} mt-12`}>
            Open the Customizer
          </Link>
        </div>
      </section>

      <section aria-labelledby="process-heading" className="border-t border-line">
        <div className={section}>
          <div className={heading}>
            <h2 id="process-heading" className="type-display text-display-lg">
              Our Process
            </h2>
            <p className="max-w-[58ch] text-body-lg text-ash">{QUOTES.precision}</p>
          </div>
          <ol className="mt-14 grid gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-5">
            {PROCESS.map((step, i) => (
              <li key={step.name}>
                <div className="stitch-seam" aria-hidden="true" />
                <p className="tabular type-display mt-5 text-display-md text-gold" aria-hidden="true">
                  {i + 1}
                </p>
                <h3 className="type-display mt-2 text-display-sm text-chalk">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.name}
                </h3>
                <p className="mt-3 text-body-sm text-ash">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="director-heading" className="border-t border-line bg-basalt">
        <div className="mx-auto max-w-[1440px] px-gutter py-24 md:py-32">
          <h2 id="director-heading" className="type-label text-gold">
            A Message From the Director
          </h2>
          <figure className="mt-6">
            <blockquote className="type-display max-w-[30ch] text-display-md font-semibold text-chalk">
              “{DIRECTOR.quote}”
            </blockquote>
            <figcaption className="mt-6 text-body text-ash">
              <span className="font-semibold text-chalk">{SITE.founder.name}</span>, {SITE.founder.role}
            </figcaption>
          </figure>
          <Link href="/about#director" className="link mt-6 inline-flex h-11 items-center text-body-sm">
            Read the full message
          </Link>
        </div>
      </section>

      <section aria-labelledby="fitting-heading" className="border-t border-line">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-gutter py-24 md:grid-cols-[1fr_1.2fr] md:py-32">
          <div>
            <h2 id="fitting-heading" className="type-display text-display-lg">
              Fittings by Appointment
            </h2>
            <p className="mt-6 max-w-[44ch] text-body-lg text-ash">
              From the first consultation to the final fitting, every client is guided through a
              seamless journey. Choose what you need and pick a time.
            </p>
            <address className="tabular mt-6 grid gap-1 text-body-sm text-ash not-italic">
              <p>
                {SITE.atelier.street}, {SITE.atelier.city}
              </p>
              <p>{SITE.atelier.hours}</p>
              <p>
                <a href={SITE.atelier.phoneHref} className="link">
                  {SITE.atelier.phone}
                </a>
              </p>
            </address>
          </div>
          <ul>
            {SERVICES.map((service) => (
              <li key={service.id}>
                <div className="stitch-baste" aria-hidden="true" />
                <Link
                  href={`/book?service=${service.id}`}
                  className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 py-7"
                >
                  <h3 className="type-display text-display-md text-chalk group-hover:text-gold-hi">
                    {service.name}
                  </h3>
                  <p className="tabular type-label text-gold">{service.minutes}&nbsp;min</p>
                  <p className="col-span-2 max-w-[52ch] text-body text-ash">{service.note}</p>
                </Link>
              </li>
            ))}
            <li aria-hidden="true" className="stitch-baste" />
          </ul>
        </div>
      </section>
    </>
  );
}
