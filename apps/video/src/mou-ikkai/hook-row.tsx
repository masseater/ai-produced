import { Array as Arr, pipe } from "effect";
import type { ReactNode } from "react";

import type { Size, Tone } from "#/mou-ikkai/glyphs";
import { Glyphs } from "#/mou-ikkai/glyphs";

/** @hime5 video.hook-row.hook */
const HOOK = [
  { id: "mo", char: "も" },
  { id: "u", char: "う" },
  { id: "i1", char: "い" },
  { id: "q", char: "っ" },
  { id: "ka", char: "か" },
  { id: "i2", char: "い" },
] as const;

/** @hime5 video.hook-row.now */
const NOW = 1;

const toneOf = (position: number, sung: number): Tone => {
  if (position < sung - NOW) {
    return "sung";
  }
  if (position === sung - NOW) {
    return "now";
  }
  return "ahead";
};

/** @hime5 video.hook-row.hook-row-props */
export type HookRowProps = Readonly<{ sung: number; size: Size }>;

export const HookRow = ({ sung, size }: HookRowProps): ReactNode => (
  <div className="flex">
    {pipe(
      HOOK,
      Arr.map(({ id, char }, position) => (
        <Glyphs key={id} text={char} tone={toneOf(position, sung)} size={size} />
      )),
    )}
  </div>
);
