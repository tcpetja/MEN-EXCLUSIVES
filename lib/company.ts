/**
 * The company in its own words. Everything here is taken from the Men
 * Exclusive company profile (2026) and brand guidelines, with spelling slips
 * corrected and the lines that refer to "this profile" adapted for the web.
 */
import type { ServiceId } from "./booking";
import type { LineId } from "./products";

export const WELCOME = [
  "We are happy to have you here and to introduce you to the world of fine tailoring and timeless style. From the first stitch to the final finish, we focus on quality, precision, and giving every man the confidence of a perfect suit.",
  "At Men Exclusive, a suit is more than just clothing: it is a statement of character and style. Each piece is made with care, combining classic tailoring with modern design. Whether you need a sharp look for business or a striking outfit for a special occasion, our suits are made to help you feel confident and look your best.",
  "We invite you to enjoy a world of style, quality, and attention to detail, where every suit is crafted to make a lasting impression.",
];

export const ABOUT = {
  lead: "Men Exclusive is dedicated to crafting suits that blend timeless elegance with modern style. Every garment reflects precision, quality, and the confidence it gives every gentleman.",
  body: [
    "Our goal is to deliver a luxury menswear experience unlike any other. From personalized consultations to the final tailored fit, we aim to empower men to feel confident and distinguished in every setting. We focus on style, craftsmanship, and attention to detail in every suit we create.",
    "We pride ourselves on delivering a personalized luxury experience. From the first consultation to the final fitting, every client is guided through a seamless journey, ensuring their suit is not only tailored to perfection but also a reflection of their personal style and presence.",
  ],
  honour:
    "Over the years, Men Exclusive has had the honor of dressing professionals, grooms, and style enthusiasts who trust us for our commitment to quality and timeless design.",
};

export const OBJECTIVES = {
  lead: "To deliver an exceptional menswear experience that combines style, precision, and confidence. We aim to empower every gentleman with perfectly tailored suits that reflect sophistication.",
  points: [
    "We aim to perfect the art of suit-making by blending traditional techniques with modern precision. Each design reflects our commitment to sophistication and individuality.",
    "Our focus is on creating a seamless experience, from fabric selection to final fitting, ensuring every client receives personal attention and unmatched quality.",
  ],
};

export const MISSION_STATEMENT = {
  lead: "With years of expertise and a passion for timeless design, we continue to refine the art of tailoring.",
  body: "Every stitch, fabric, and finish is thoughtfully selected to reflect our clients’ unique character while upholding the highest standards of craftsmanship. We believe that true style is defined by precision, confidence, and individuality. Our commitment goes beyond creating suits: it’s about crafting experiences that make every man look sharp, feel empowered, and stand out effortlessly.",
};

export const VISION =
  "Our vision is to redefine men’s fashion by becoming a symbol of sophistication, trust, and excellence in the tailoring industry. We aim to inspire confidence through clothing, offering modern gentlemen more than garments, but an identity. As we grow, we envision Men Exclusive as a global brand known for innovation, personalized service, and a deep respect for the artistry behind every suit. We see a future where every client, no matter where they are, can experience the confidence and elegance that only a perfectly tailored suit can bring.";

export const MISSION = {
  lead: "Our mission is to deliver exceptional quality and personalized service through every garment we create.",
  points: [
    "Offering premium craftsmanship with attention to every detail.",
    "Providing expert style consultations and bespoke experiences.",
    "Upholding excellence, integrity, and timeless design in all we do.",
  ],
};

export const QUOTES = {
  season: "Style fades, but the language of a good suit never goes out of season.",
  armor:
    "A well-tailored suit is the armor of modern success. It doesn’t just change how you look, it transforms how the world sees you.",
  ambition: "A great suit doesn’t just fit the body. It fits the man’s ambition.",
  precision:
    "Precision is at the heart of everything we do. Every suit, accessory, and detail is carefully considered to ensure style, comfort, and timeless elegance.",
};

export interface Offering {
  name: string;
  points: string[];
  /** Where on the site a customer can act on it, if anywhere. */
  href?: string;
  action?: string;
}

export const OFFER_INTRO =
  "Crafted for the modern gentleman, our services combine precision tailoring and timeless design. From bespoke suits to custom fittings, we ensure every piece elevates your style and confidence.";

export const OFFERINGS: Offering[] = [
  {
    name: "Ready-to-Wear Suits",
    points: ["Tailored to fit perfectly, using premium fabrics.", "Styles for business, special occasions, and weddings."],
    href: "/collection",
    action: "Shop the Collection",
  },
  {
    name: "Personalized Styling",
    points: [
      "One-on-one sessions to create a signature look tailored to your personality.",
      "Guidance on color, fit, and combinations for maximum impact.",
    ],
    href: "/book?service=consultation",
    action: "Book a Consultation",
  },
  {
    name: "Accessories",
    points: [
      "Ties, cufflinks, and pocket squares for a refined look.",
      "Lapel flowers and other finishing touches to elevate every outfit.",
    ],
  },
  {
    name: "Fittings & Adjustments",
    points: [
      "Multiple fittings to ensure flawless comfort and precision.",
      "Minor alterations to maintain a perfect fit over time.",
    ],
    href: "/book?service=alterations",
    action: "Book a Fitting",
  },
];

export const CLIENT_SERVICES: Offering[] = [
  {
    name: "Wardrobe Planning",
    points: [
      "Advice on coordinating outfits for weddings, corporate events, and formal occasions.",
      "Assistance in planning seasonal wardrobe updates and essential staples.",
    ],
  },
  {
    name: "Exclusive Client Experience",
    points: [
      "Priority appointments, personalized recommendations, and a luxury shopping environment.",
      "Attention to detail and exceptional service for a seamless, premium journey.",
    ],
  },
  {
    name: "Special Occasion Packages",
    points: [
      "Curated styling and full-service outfit planning for weddings, galas, and celebrations.",
      "Includes suit, accessories, and styling consultation to ensure a flawless look.",
    ],
  },
  {
    name: "Limited Edition Collections",
    points: [
      "Access to exclusive fabrics, seasonal trends, and limited edition designs.",
      "A chance to stand out with pieces that are unique and highly sought-after.",
    ],
  },
];

/** The five steps of the process, in order. */
export const PROCESS: { name: string; text: string; service?: ServiceId }[] = [
  {
    name: "Consultation & Styling",
    text: "We begin with a personalized consultation to understand your style, preferences, and the occasion. Our experts provide guidance on fabrics, colors, and cuts to create a look that is uniquely yours.",
    service: "consultation",
  },
  {
    name: "Measurement & Fitting",
    text: "Precise measurements are taken to guarantee the perfect fit. Multiple fittings may be scheduled to ensure comfort, posture, and proportion are flawless.",
    service: "measurement",
  },
  {
    name: "Fabric Selection",
    text: "Clients choose from premium fabrics sourced globally, selected for texture, durability, and elegance. Each fabric sets the tone for a timeless, high-quality suit.",
  },
  {
    name: "Tailoring & Craftsmanship",
    text: "Each suit is crafted with meticulous attention to detail, ensuring perfect fit, comfort, and durability. Premium finishing touches and high-quality stitching guarantee that it reflects sophistication, style, and confidence.",
  },
  {
    name: "Final Fitting & Delivery",
    text: "The final suit is fitted and adjusted as needed. Accessories, styling tips, and finishing touches are provided to ensure the suit is not just worn, but experienced with confidence and sophistication.",
  },
];

export const LOOKS_INTRO =
  "Every collection reflects a balance of tradition and modern style. Our designers carefully select fabrics and details inspired by global tailoring influences, ensuring every man finds his perfect fit and identity in our range.";

/** The three signature looks, each pointing at the line that carries it. */
export const LOOKS: { name: string; line: LineId; motto: string; text: string }[] = [
  {
    name: "British",
    line: "executive",
    motto: "Timeless. Structured. Refined.",
    text: "Tailored with precision, the British suit embodies heritage and discipline. Think strong shoulders, defined lines, and fabrics that command respect. Ideal for formal and business settings.",
  },
  {
    name: "Tuxedo",
    line: "black-tie",
    motto: "Polished. Formal. Unmistakable.",
    text: "Satin lapels, a single button and a clean, uninterrupted front. The look for galas, celebrations and every evening that asks for your best.",
  },
  {
    name: "Italian",
    line: "double-breasted",
    motto: "Confident. Fluid. Distinctive.",
    text: "A wrapped double-breasted front and a line that moves with you. Presence without stiffness, for the man who wears his suit rather than the other way round.",
  },
];

export const DIRECTOR = {
  quote:
    "Fashion is more than clothing: it is a statement of character. We believe that a suit should reflect your personality, ambition, and individuality.",
  message: [
    "Fifteen years ago, I started Men Exclusive with a simple vision: to create suits that empower men to look and feel their absolute best. What began as a small dream has grown into a brand dedicated to precision, elegance, and timeless style.",
    "My goal has always been to blend classic tailoring with modern sophistication, ensuring every client who walks through our doors experiences confidence, comfort, and distinction. I believe that a suit is more than just clothing: it is a statement of who you are.",
    "As we continue to grow, my vision remains clear: to elevate men’s fashion, set new standards in craftsmanship, and offer personalized experiences that leave a lasting impression. Thank you for being part of the Men Exclusive journey, and I look forward to helping you discover your perfect style.",
  ],
};

export const STANDARD = {
  lead: "Excellence isn’t just a goal. It’s the foundation of everything we create. Every suit is the result of careful craftsmanship, precise tailoring, and a deep appreciation for the timeless art of men’s fashion.",
  body: "From the first cut of fabric to the final fitting, every detail reflects sophistication, confidence, and lasting quality. This standard defines who we are and how we serve, ensuring every garment feels as remarkable as it looks.",
  promise: "Crafting Confidence, One Suit at a Time",
  handling:
    "Every suit we handle represents our dedication to quality, style, and authenticity. Whether creating a new masterpiece, sourcing exclusive pieces, or offering pre-loved suits for a second life, our team ensures every client receives a personalized experience that embodies confidence and sophistication.",
  points: [
    "Expert tailoring and precision craftsmanship",
    "Premium styling and personalized consultations",
    "Selling and curating exclusive suits",
    "Integrity and professionalism in every transaction",
    "Creating lasting impressions with every garment",
  ],
  team: "We’re all about making sure every client walks out feeling confident and looking sharp. Whether it’s creating a new suit, helping you style a look, or finding that perfect pre-loved piece, we put our heart into every detail. This is what drives us: precision, passion, and making sure you leave with something that’s truly yours.",
};
