# Men Exclusive

*Dress to Impress.* The Men Exclusive website: a scroll-driven 3D showcase of
the suit, a live fabric and cut customizer, a ready-to-wear collection with a
bag, the company's story, and appointment booking for consultations,
measurements and fittings in Johannesburg.

Built with Next.js 16 (App Router, Cache Components), Tailwind CSS 4,
Framer Motion and Three.js through React Three Fiber. The design system lives
in [`DESIGN.md`](./DESIGN.md) and follows the Men Exclusive brand guidelines
(gold `#A38336`, off-white `#F5F5F5`, black `#000000`, Montserrat).

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript |
| `npm run audit` | Accessibility, console and layout audit across every route and flow |
| `npm run render:stills` | Re-photographs every catalogue suit from the 3D model |

`audit` and `render:stills` drive a real browser with
[Playwright](https://playwright.dev). They need the dev server running, and
Playwright with Chromium available (`npm i -D playwright` then
`npx playwright install chromium`, if it is not already on the machine).

## Where things are

```
app/
  page.tsx                 Home: hero, offer, signature looks, customizer, process, fittings
  about/                   The company: story, mission, vision, standard, director's message
  bespoke/                 Fabric and cut customizer
  collection/              Catalogue grid with filters; [slug] product pages
  book/                    Four-step appointment booking
  checkout/                Bag summary (payment is not connected)
  api/availability         Free times for a day
  api/appointments         Creates an appointment
  studio/                  Bare stage used to photograph the suits
components/
  suit/                    The suit, cut in code
    geometry.ts              body block, fronts, lapels, collar, sleeves, pockets
    weaves.ts, fabrics.ts    procedural wool, cashmere, linen and velvet
    lighting.ts              studio and hero lighting states
    SuitModel.tsx, Stage.tsx materials, lights, canvas
  hero/ customizer/ catalog/ cart/ booking/ site/ ui/
lib/
  company.ts               The company in its own words (from the company profile)
  products.ts              The 12 suits, sizes, size chart and prices
  booking.ts               Services, opening hours, validation
  booking-store.ts         In-memory appointment store (replace with a real one)
  site.ts                  Name, address, phone, email, hours, locale (en-ZA) and currency (ZAR)
scripts/
  render-stills.mjs        3D model → public/suits/v2/*.webp
  audit.mjs                axe-core + console + layout + flow checks
```

## What is real and what is a stand-in

- **The suit is generated, not downloaded.** Lapel and button choices re-cut
  geometry; cloth choices swap procedural textures. Product photographs are
  rendered from the same model, so they always match.
- **Appointments are held in server memory.** They vanish on restart and are
  not shared between server instances. Some times are marked as taken by a
  fixed rule so the calendar behaves like a busy one. No email is sent.
  Replace `lib/booking-store.ts` with your calendar or database.
- **Checkout stops at the bag summary.** No payment provider is connected.
- **The bag is stored in the browser** (`localStorage`).
- **Prices are placeholders**, in rand, in `lib/products.ts` and
  `components/suit/config.ts`. So are the product names and descriptions.
- **Opening hours are a placeholder** (`lib/site.ts`, `lib/booking.ts`): the
  company documents do not state them, and the booking calendar depends on them.
- **The site asks search engines not to index it** while those placeholders
  stand. To launch, delete `app/robots.ts` and the `robots` line in
  `app/layout.tsx`.
- **The logo is the supplied raster file** (`public/brand/leopard-gold.webp`).
  Swap in the vector artwork in `components/site/Logo.tsx` when it is available.
- **Company copy, address, phone and email** come from the company profile and
  brand guidelines (`lib/company.ts`, `lib/site.ts`).
