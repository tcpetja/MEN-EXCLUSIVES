# Men Exclusive — Design System

This system applies the **Men Exclusive brand guidelines** to the website. The
guidelines decide the palette, the typeface, the logo and the voice; this file
records how each is used on screen and adds what a website needs beyond them
(surfaces, states, motion, accessibility, the 3D suit).

The tokens below are mirrored one-to-one in `app/globals.css` (`@theme`), and
the 3D lighting values in `components/suit/lighting.ts`. Change them here
first.

## 1. Principles

1. **Luxury, clarity, strength.** The three words of the brand voice are also
   the three colours: gold, off-white, black. Nothing else competes with them.
2. **The suit is the loudest thing on every screen.** Interface chrome stays
   flat and quiet so cloth, cut and light carry the page.
3. **Sharp edges.** Corners are square (0–2 px). Round is reserved for the
   things that are round in the workshop: the buttons on the jacket.
4. **Structure comes from the workroom.** A dashed line is a basting stitch
   and means *provisional*. A solid gold line is a finished seam and means
   *settled*. Cloth choices are pinked-edge swatches.
5. **Motion answers the customer.** Scroll turns the suit; a choice re-cuts
   it; a drawer opens. Nothing loops, nothing animates on its own.

## 2. Logo

- The mark is the leopard, in gold, used exactly as supplied
  (`public/brand/leopard-gold.webp`). Never recolour, stretch, crop or place
  effects on it (brand guidelines, *Logo Usage* and *Don'ts*).
- The lockup is the mark, then **MEN EXCLUSIVE** in Montserrat ExtraBold
  capitals with 0.14 em tracking, then **DRESS TO IMPRESS** beneath it in
  small tracked capitals. All gold on black.
- Keep clear space around the lockup of at least the height of the wordmark.
- Browser icons are the mark on brand black (`app/icon.png`,
  `app/apple-icon.png`).
- The lockup is built by `components/site/Logo.tsx`. When the vector artwork
  (SVG) is available, replace the image there; nothing else changes.

## 3. Colour

The official palette, from the brand guidelines:

| Brand colour | Hex | Token | Role |
| --- | --- | --- | --- |
| Gold | `#A38336` | `gold` | Primary actions, selection, links, the logo |
| Gold, 40 % tint | `#C8B586` | `gold-hi` | Hover state of gold, focus ring, highlight of the gold button |
| Off-white | `#F5F5F5` | `chalk` | Primary text |
| Grey | `#A0A0A0` | `ash` | Secondary text |
| Grey | `#737373` | `line-strong` | Control boundaries |
| Black | `#000000` | `obsidian` | Page ground |

Two lifted blacks and a hairline are added for surfaces, and one colour
outside the palette for errors:

| Token | Hex | Role |
| --- | --- | --- |
| `basalt` | `#0D0D0D` | Raised surface: alternate sections, drawers, dialogs |
| `graphite` | `#171717` | Inset surface: inputs, selected tiles |
| `line` | `#2B2B2B` | Hairline dividers (decorative only) |
| `ember` | `#E8907A` | Errors only |

### Contrast (WCAG 2.1)

| Foreground | on black | on `basalt` | on `graphite` |
| --- | --- | --- | --- |
| `chalk` | 19.3 : 1 | 17.8 : 1 | 16.4 : 1 |
| `ash` | 8.0 : 1 | 7.4 : 1 | 6.9 : 1 |
| `gold` | 5.9 : 1 | 5.4 : 1 | 5.0 : 1 |
| `gold-hi` | 10.4 : 1 | 9.6 : 1 | 8.9 : 1 |
| `ember` | 8.7 : 1 | 8.1 : 1 | 7.4 : 1 |
| `line-strong` (non-text) | 4.4 : 1 | 4.1 : 1 | 3.8 : 1 |

Black text on a gold fill is 5.9 : 1. Brand gold passes AA as text on every
surface; long passages are always `chalk` or `ash`.

### The gold button

The primary action is a brushed gold bar: brand gold at the edges rising to
its own 40 % tint at the centre, with a fine grain. Every stop is from the
official palette.

```css
background-image:
  repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 3px),
  linear-gradient(100deg, #A38336 0%, #B59C5E 30%, #C8B586 50%, #B59C5E 70%, #A38336 100%);
```

Its label is black: 5.9 : 1 at the edges, 10.4 : 1 at the centre. Pressed, it
dims by 5 % (5.4 : 1).

## 4. Typography

**Montserrat** is the brand typeface, used for everything. It is
self-hosted from `app/fonts` as a variable font (no third-party requests).

| Token | Size | Line height | Weight | Use |
| --- | --- | --- | --- | --- |
| `display-xl` | `clamp(2.5rem, 6.2vw, 5.5rem)` | 1.02 | 700 | Hero headline only |
| `display-lg` | `clamp(2rem, 4.2vw, 3.5rem)` | 1.06 | 700 | Page titles, section headings |
| `display-md` | `clamp(1.5rem, 2.6vw, 2.25rem)` | 1.15 | 700 | Sub-section headings, pull quotes |
| `display-sm` | `1.25rem` | 1.25 | 700 | Card titles, drawer titles |
| `body-lg` | `1.125rem` | 1.6 | 400 | Lead paragraphs |
| `body` | `1rem` | 1.6 | 400 | Default |
| `body-sm` | `0.875rem` | 1.5 | 400 | Helper text, captions |
| `label` | `0.8125rem` | 1.3 | 600 | Field labels, small headings |

Rules:

- Display type is set tight (−0.02 em), as the headings are in the brand
  guidelines. Headings and buttons use Title Case.
- Tracked capitals belong to the logo lockup only. The one other exception is
  the selvedge strip on a cloth swatch, because real selvedge lettering is
  woven that way.
- Headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty` and a
  measure of 60–68 characters.
- Prices, sizes, dates and times use tabular numerals and are formatted with
  `Intl` for `en-ZA`: prices in rand (`R 7 500`), dates as
  “Friday, 20 November 2026”, the 24-hour clock.
- Real typography only: `…`, curly quotes, non-breaking spaces between a
  number and its unit.

## 5. Space, Shape, Elevation

- **Spacing** follows a 4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
  Sections are separated by 96–128 px on desktop, 64 px on mobile.
- **Page gutter** is `clamp(1.25rem, 4vw, 4rem)`; content maxes at 1440 px.
- **Radius** is `2px` for controls and `0` for surfaces.
- **Elevation** is never a soft grey shadow. A raised surface is `basalt` with
  a 1 px `line` edge; a modal surface adds a `rgb(0 0 0 / 0.72)` scrim.
- **Hit targets** are at least 44 × 44 px.

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `ease-cut` | `cubic-bezier(0.2, 0.7, 0.1, 1)` | Things that travel: drawers, dialogs, step changes, image zoom |
| `ease-press` | `cubic-bezier(0.4, 0, 0.2, 1)` | Things that fade: backdrops, the hero poster |
| `dur-move` | `420ms` | Drawers, dialogs, step transitions |

- Animate `transform` and `opacity` only. Never `transition: all`.
- Hover, press and selection change colour at once, with no transition.
- The hero is scroll-linked through a spring (stiffness 90, damping 24), so it
  is always interruptible.
- Under `prefers-reduced-motion: reduce` the hero becomes a static sequence:
  the suit holds its final pose and the chapters stack as ordinary sections.
  Every transition and animation duration collapses to zero.

## 7. Components

**Primary button.** The gold bar of §3, black label, 48 px tall, 2 px radius.
Hover brightens by 10 %; pressed dims by 5 %. The label names the action
(“Add to Bag”, “Confirm Appointment”), never “Submit”.

**Secondary button.** Transparent, 1 px `line-strong` border, `chalk` label.
Hover moves the border and label to `gold-hi`.

**Text link.** `gold`, underlined with a 1 px offset rule. Hover is `gold-hi`.

**Focus.** Every interactive element shows a 2 px `gold-hi` ring with a 2 px
gap on `:focus-visible`. Compound controls (swatches, size chips, calendar
days) draw the ring on the visible tile, not the hidden input.

**Field.** `graphite` fill, 1 px `line-strong` border, label always visible
above. Errors appear directly under the field in `ember` with an icon and say
how to fix the problem.

**Option tile.** A native radio with a styled label. Unselected:
`line-strong` border. Selected: `gold` border plus a gold check disc, so
colour is never the only signal.

**Cloth swatch.** A pinked-edge rectangle carrying the real weave texture and
a selvedge strip. This is the only place the pinked edge appears.

**Stitch line.** Dashed `chalk` at 40 % (the basting stitch) for steps that
are not yet settled; solid `gold` (the finished seam) once they are.

**Drawer and dialog.** Native `<dialog>`: focus is trapped, the page behind is
inert, `Esc` closes, focus returns to the trigger, scroll is contained.

**Pocket label.** The appointment confirmation is set as the label sewn inside
a jacket: the leopard, the name, “Reserved expressly for”, the customer's
name, the date and a reference number.

## 8. The Suit (3D)

The suit is generated in code (`components/suit`), so cloth, lapel and button
choices change real geometry and materials rather than swapping pictures. The
brand's imagery style asks for photography that is “visually striking” and
evokes “confidence, elegance, and timeless style”; until the company's own
photographs are supplied, the rendered suit stands in for it.

**Cloth is woven, not painted.** `weaves.ts` builds each cloth from its
structure: warp and weft yarns with round cross-sections passing over and
under each other (2/2 twill for worsted wool at about 35 threads per
centimetre, plain weave for linen with slubs and daylight between the yarns,
a twill under a brushed nap for cashmere, pile for velvet, poplin for the
shirt, silk repp for the tie). Each yarn takes a slightly different shade.
From the structure come a colour map and a normal map.

**Cloth answers light the way it does in the hand.** Each cloth has its own
roughness, a low specular reflection, and a sheen for the fibres that stand
off its surface (`fabrics.ts`). Tone drifts slowly across the garment at
three scales the weave tile does not share, so nothing reads as a repeating
pattern.

**Cloth hangs.** The jacket stands off the form in soft folds at the skirt,
the sleeves twist as they fall and crease inside the elbow, and the surface
keeps the slight unevenness of pressed cloth (`geometry.ts`).

**Sleeves are set in, as a tailor sets them.** The body has a real armhole:
a teardrop-shaped loop on its side, narrow at the shoulder point and fuller
under the arm. Each sleeve starts on that seam. Its head leaves the body
along the line of the shoulder, rolls over the shoulder point and turns down
into the hanging sleeve, so the shoulder flows into the arm the way it does
on a finished jacket. The sleeve is cut in two pieces, with a hind-arm seam
behind and a forearm seam in front. For its last 9 cm the hind-arm seam opens
into the cuff vent, where the button side laps over the other.

**Seams are pressed, not drawn.** Every seam (centre back, sides, front
darts, shoulders, both sleeve seams, the armhole) is a fine valley in the
surface with the low ridge either side that pressed-open seam allowances
leave under the cloth. Shade is painted in where one layer hangs over
another: around the armhole under the sleeve head, under the arms, inside
the fronts.

**Edges have thickness.** The front edges, the hem and the cuffs are turned:
the cloth rounds over a 2 mm radius and continues underneath as the facing,
hem or cuff turn-up. The fronts carry a line of pick stitching 6 mm in.
Lapels, collar and pocket flaps have the same rounded edge, a little finer,
with their own line of edge stitching; the left lapel has its buttonhole.

The internal studio page (`/studio`) takes `yaw`, `dist`, `camX` and `camY`
in the query string, for checking any of this up close.

- **Stage:** black, no visible floor. The form has a linen-covered neck, a
  brass cap and a brass pole.
- **Lights:** a warm key (`#FFF0DC`), a cool rim (`#9FC4FF`) and a gold kicker.
  The hero moves between four lighting states as the customer scrolls.
- **Stills:** catalogue and fallback images are rendered from the same model
  with `npm run render:stills`, into a versioned folder (`STILLS` in
  `lib/products.ts`) so caches never show an old render.
- If WebGL is unavailable the page shows the rendered still instead.

## 9. Voice

From the brand guidelines: **confident, refined, and aspirational**, while
remaining approachable. Company copy (About, services, process, the
director's message) is taken from the company profile and kept in
`lib/company.ts`. Interface copy is plain and exact: speak to the customer in
the second person and say what will happen (“Choose a time”, “Add to Bag”,
“That time was just taken. Choose another.”). Use numerals for counts and
measurements. No exclamation marks.

## 10. Accessibility Floor

- WCAG 2.1 AA throughout (see the contrast table in §3).
- One `<h1>` per page, headings in order, landmarks present, a skip link first
  in the tab order.
- Every control is reachable and operable by keyboard. Dragging the suit has
  button equivalents (“Front”, “Side”, “Back”).
- Interface text never sits on the 3D canvas where the cloth behind it can
  change. Viewer controls have their own solid strip; the hero, whose suit is
  always dark, adds a scrim under its text on narrow screens.
- The 3D canvas is exposed as an image with a text description of the current
  configuration; changes are announced through a polite live region.
- `npm run audit` runs axe-core and layout/console checks across every route
  at desktop and mobile widths.
