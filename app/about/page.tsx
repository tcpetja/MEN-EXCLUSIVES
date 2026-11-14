import type { Metadata } from "next";
import Link from "next/link";
import { button } from "@/components/ui/button";
import {
  ABOUT,
  CLIENT_SERVICES,
  DIRECTOR,
  MISSION,
  MISSION_STATEMENT,
  OBJECTIVES,
  OFFERINGS,
  QUOTES,
  STANDARD,
  VISION,
  WELCOME,
} from "@/lib/company";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Men Exclusive is dedicated to crafting suits that blend timeless elegance with modern style. Our mission, our vision, our standard and a message from the director.",
};

const wrap = "mx-auto max-w-[1440px] px-gutter";
const split = "grid gap-x-16 gap-y-8 md:grid-cols-[1fr_1.3fr]";
const prose = "grid max-w-[64ch] gap-5 text-body-lg text-ash";

function Quote({ children }: { children: string }) {
  return (
    <blockquote className="type-display max-w-[28ch] border-l-2 border-gold pl-6 text-display-md font-semibold text-chalk italic">
      “{children}”
    </blockquote>
  );
}

export default function AboutPage() {
  return (
    <>
      <section className={`${wrap} pt-14 pb-24 md:pt-20 md:pb-32`}>
        <div className={split}>
          <h1 className="type-display text-display-lg">Welcome to Men&nbsp;Exclusive</h1>
          <div className={prose}>
            {WELCOME.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-us" className="border-t border-line bg-basalt">
        <div className={`${wrap} py-24 md:py-32`}>
          <div className={split}>
            <div>
              <h2 id="about-us" className="type-display text-display-lg">
                About Us
              </h2>
              <div className="mt-10">
                <Quote>{QUOTES.season}</Quote>
              </div>
            </div>
            <div className={prose}>
              <p className="font-semibold text-chalk">{ABOUT.lead}</p>
              {ABOUT.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <p>{ABOUT.honour}</p>
            </div>
          </div>

          <div className={`${split} mt-20 border-t border-line pt-16`}>
            <h3 className="type-display text-display-md">Our Objectives</h3>
            <div>
              <p className="max-w-[64ch] text-body-lg text-ash">{OBJECTIVES.lead}</p>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                {OBJECTIVES.points.map((point) => (
                  <li key={point} className="border-t border-gold pt-5 text-body text-ash">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="mission" className="border-t border-line">
        <div className={`${wrap} py-24 md:py-32`}>
          <div className={split}>
            <div>
              <h2 id="mission" className="type-display text-display-lg">
                Mission Statement
              </h2>
              <p className="type-display mt-6 max-w-[26ch] text-display-sm font-semibold text-gold">
                {MISSION_STATEMENT.lead}
              </p>
            </div>
            <div className={prose}>
              <p>{MISSION_STATEMENT.body}</p>
              <Quote>{QUOTES.armor}</Quote>
            </div>
          </div>

          <div className="mt-20 grid gap-x-16 gap-y-14 border-t border-line pt-16 md:grid-cols-2">
            <div>
              <h3 className="type-display text-display-md">Our Vision</h3>
              <p className="mt-5 max-w-[64ch] text-body text-ash">{VISION}</p>
            </div>
            <div>
              <h3 className="type-display text-display-md">Our Mission</h3>
              <p className="mt-5 max-w-[64ch] text-body text-ash">{MISSION.lead}</p>
              <ul className="mt-6">
                {MISSION.points.map((point) => (
                  <li key={point} className="border-t border-line py-4 text-body text-chalk last:border-b">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="services" className="border-t border-line bg-basalt">
        <div className={`${wrap} py-24 md:py-32`}>
          <h2 id="services" className="type-display text-display-lg">
            Services &amp; Offerings
          </h2>
          <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
            {[...OFFERINGS, ...CLIENT_SERVICES].map((offer) => (
              <li key={offer.name} className="border-t border-gold pt-6">
                <h3 className="type-display text-display-sm text-chalk">{offer.name}</h3>
                <ul className="mt-4 grid gap-3 text-body-sm text-ash">
                  {offer.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="standard" className="border-t border-line">
        <div className={`${wrap} py-24 md:py-32`}>
          <div className={split}>
            <div>
              <h2 id="standard" className="type-display text-display-lg">
                The Men Exclusive Standard
              </h2>
              <p className="type-display mt-6 text-display-sm font-semibold text-gold italic">{STANDARD.promise}</p>
            </div>
            <div className={prose}>
              <p className="font-semibold text-chalk">{STANDARD.lead}</p>
              <p>{STANDARD.body}</p>
              <p>{STANDARD.handling}</p>
              <ul className="mt-2 text-body text-chalk">
                {STANDARD.points.map((point) => (
                  <li key={point} className="border-t border-line py-4 last:border-b">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <figure className="mt-20 border-t border-line pt-16">
            <blockquote className="max-w-[70ch] text-body-lg text-chalk">“{STANDARD.team}”</blockquote>
            <figcaption className="type-label mt-5 text-gold">The Men Exclusive Team</figcaption>
          </figure>
        </div>
      </section>

      <section id="director" aria-labelledby="director-heading" className="border-t border-line bg-basalt">
        <div className={`${wrap} py-24 md:py-32`}>
          <div className={split}>
            <div>
              <h2 id="director-heading" className="type-display text-display-lg">
                Message From the Director
              </h2>
              <p className="mt-6 text-body text-ash">
                <span className="type-display block text-display-sm text-gold">{SITE.founder.name}</span>
                {SITE.founder.role}
              </p>
            </div>
            <div className={prose}>
              <Quote>{DIRECTOR.quote}</Quote>
              {DIRECTOR.message.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="contact" className="border-t border-line">
        <div className={`${wrap} py-24 md:py-32`}>
          <div className={split}>
            <h2 id="contact" className="type-display text-display-lg">
              Contact Us
            </h2>
            <div>
              <address className="grid gap-6 text-body-lg not-italic sm:grid-cols-2">
                <div>
                  <h3 className="type-label text-gold">Address</h3>
                  <p className="mt-2 text-chalk">{SITE.atelier.street}</p>
                  <p className="tabular text-chalk">{SITE.atelier.city}</p>
                  <p className="tabular mt-2 text-body-sm text-ash">{SITE.atelier.hours}</p>
                </div>
                <div>
                  <h3 className="type-label text-gold">Phone &amp; Email</h3>
                  <p className="mt-2">
                    <a href={SITE.atelier.phoneHref} className="link tabular">
                      {SITE.atelier.phone}
                    </a>
                  </p>
                  <p>
                    <a href={`mailto:${SITE.atelier.email}`} className="link break-all">
                      {SITE.atelier.email}
                    </a>
                  </p>
                </div>
              </address>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/book" className={button.primary}>
                  Book a Fitting
                </Link>
                <Link href="/collection" className={button.secondary}>
                  Shop the Collection
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
