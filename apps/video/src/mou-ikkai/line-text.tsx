import { Array as Arr, Number as Num, Option, pipe } from "effect";
import type { ReactNode } from "react";

import type { Size, Tone } from "#/mou-ikkai/glyphs";
import { Glyphs } from "#/mou-ikkai/glyphs";
import type { Line, Word } from "#/mou-ikkai/song";

/** @hime5 video.line-text.fit */
type Fit = Readonly<{ maxChars: number; size: Size }>;

/** @hime5 video.line-text.directions */
const directions = {
  across: "flex max-w-420 flex-wrap gap-x-12",
  down: "flex max-h-215 flex-wrap gap-y-12 [writing-mode:vertical-rl]",
} as const;

export type Direction = keyof typeof directions;

/** @hime5 video.line-text.fits */
const fits: Readonly<Record<Direction, readonly Fit[]>> = {
  across: [
    { maxChars: 9, size: "line-xl" },
    { maxChars: 12, size: "line-lg" },
    { maxChars: 15, size: "line-md" },
  ],
  down: [
    { maxChars: 5, size: "line-xl" },
    { maxChars: 6, size: "line-lg" },
    { maxChars: 8, size: "line-md" },
  ],
};

const toneOf = (word: Word, mora: number): Tone => {
  if (word.morae.includes(mora)) {
    return "now";
  }
  const first = Arr.head(word.morae).pipe(Option.getOrElse(() => mora));
  if (first < mora) {
    return "sung";
  }
  return "ahead";
};

const sizeOf = (line: Line, direction: Direction): Size => {
  const chars = pipe(
    line.words,
    Arr.map((word) => word.text.length),
    Num.sumAll,
  );
  return Arr.findFirst(fits[direction], (fit) => chars <= fit.maxChars).pipe(
    Option.map((fit) => fit.size),
    Option.getOrElse((): Size => "line-sm"),
  );
};

/** @hime5 video.line-text.line-text-props */
export type LineTextProps = Readonly<{ line: Line; mora: number; direction: Direction }>;

export const LineText = ({ line, mora, direction }: LineTextProps): ReactNode => (
  <div className={directions[direction]}>
    {pipe(
      line.words,
      Arr.map((word) => (
        <Glyphs
          key={`${word.text}${pipe(word.morae, Arr.map(String), Arr.join(","))}`}
          text={word.text}
          tone={toneOf(word, mora)}
          size={sizeOf(line, direction)}
        />
      )),
    )}
  </div>
);
