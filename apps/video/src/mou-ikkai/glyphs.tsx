import type { ReactNode } from "react";

/** @hime5 video.glyphs.tone */
export type Tone = "sung" | "now" | "ahead";
/** @hime5 video.glyphs.size */
export type Size = "chop" | "card" | "tile" | "line-xl" | "line-lg" | "line-md" | "line-sm";

/** @hime5 video.glyphs.tones */
const tones: Readonly<Record<Tone, string>> = {
  sung: "text-(--fg)",
  now: "text-(--accent)",
  ahead: "text-(--dim)",
};

/** @hime5 video.glyphs.sizes */
const sizes: Readonly<Record<Size, string>> = {
  chop: "text-chop",
  card: "text-card",
  tile: "text-tile",
  "line-xl": "text-line-xl",
  "line-lg": "text-line-lg",
  "line-md": "text-line-md",
  "line-sm": "text-line-sm",
};

/** @hime5 video.glyphs.glyphs-props */
export type GlyphsProps = Readonly<{ text: string; tone: Tone; size: Size }>;

export const Glyphs = ({ text, tone, size }: GlyphsProps): ReactNode => (
  <span
    className={`font-sans leading-tight font-black whitespace-pre ${sizes[size]} ${tones[tone]}`}
  >
    {text}
  </span>
);
