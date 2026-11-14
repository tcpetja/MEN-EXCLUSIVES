import Image from "next/image";
import { SITE } from "@/lib/site";

/**
 * The Men Exclusive lockup: the leopard mark, the name and, when there is
 * room, the tagline. The mark is the supplied artwork, used as it is: never
 * recoloured, stretched or cropped (brand guidelines, Logo Usage).
 *
 * To swap in the vector artwork, replace /public/brand/leopard-gold.webp with
 * the SVG and update `src` below.
 */
export function Logo({
  size = "md",
  tagline = false,
  priority = false,
}: {
  size?: "md" | "lg";
  tagline?: boolean;
  priority?: boolean;
}) {
  const mark = size === "lg" ? 80 : 52;
  return (
    <span className="flex items-center gap-3" translate="no">
      <Image
        src="/brand/leopard-gold.webp"
        alt=""
        width={mark}
        height={mark}
        priority={priority}
        className="shrink-0"
        style={{ width: mark, height: mark }}
      />
      <span className="flex flex-col gap-1.5">
        <span className={`wordmark text-gold ${size === "lg" ? "text-[1.375rem]" : "text-[1rem]"}`}>
          {SITE.name}
        </span>
        {tagline && (
          <span className={`tagline text-gold ${size === "lg" ? "text-[0.6875rem]" : "text-[0.5625rem]"}`}>
            {SITE.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
