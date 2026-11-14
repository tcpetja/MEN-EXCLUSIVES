import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  const { atelier } = SITE;
  return (
    <footer className="border-t border-line bg-basalt pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-gutter py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo size="lg" tagline />
          <p className="mt-6 max-w-[40ch] text-body-sm text-ash">
            Suits that blend timeless elegance with modern style, with a personal fitting behind every
            one.
          </p>
        </div>
        <div>
          <h2 className="type-label text-gold">Visit or Contact Us</h2>
          <address className="mt-4 grid gap-1 text-body-sm text-ash not-italic">
            <p>{atelier.street}</p>
            <p className="tabular">{atelier.city}</p>
            <p className="tabular">{atelier.hours}</p>
            <p className="mt-2">
              <a href={atelier.phoneHref} className="link tabular">
                {atelier.phone}
              </a>
            </p>
            <p>
              <a href={`mailto:${atelier.email}`} className="link break-all">
                {atelier.email}
              </a>
            </p>
          </address>
        </div>
        <nav aria-label="Footer">
          <h2 className="type-label text-gold">Explore</h2>
          <ul className="mt-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex h-11 items-center text-body-sm text-chalk hover:text-gold-hi">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[1440px] px-gutter py-5 text-body-sm text-ash">
          © <span translate="no">{SITE.name}</span>. Crafting confidence, one suit at a time.
        </p>
      </div>
    </footer>
  );
}
