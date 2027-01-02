import { Array as Arr, Option, pipe } from "effect";

import { DURATION_IN_FRAMES, frameOf, song } from "#/mou-ikkai/song";
import type { Line } from "#/mou-ikkai/song";

/** @hime5 video.moment.moment */
export type Moment = Readonly<{
  line: Line;
  mora: number;
  lineFrom: number;
  sounding: boolean;
}>;

/** @hime5 video.moment.entry */
type Entry = Readonly<{
  line: Line;
  mora: number;
  lineFrom: number;
  from: number;
  to: number;
}>;

/** @hime5 video.moment.entry-step */
const ENTRY_STEP = 1;

/** @hime5 video.moment.entries */
const entries: readonly Entry[] = pipe(
  song.lines,
  Arr.flatMap((line) => {
    const lineFrom = Arr.head(line.morae).pipe(
      Option.map((mora) => frameOf(mora.start)),
      Option.getOrElse(() => DURATION_IN_FRAMES),
    );
    return pipe(
      line.morae,
      Arr.map((mora, index) => ({
        line,
        mora: index,
        lineFrom,
        from: frameOf(mora.start),
        to: frameOf(mora.start + mora.length),
      })),
    );
  }),
);

/** @hime5 video.moment.entry-by-frame */
const entryByFrame: readonly Entry[] = pipe(
  entries,
  Arr.flatMap((entry, index) => {
    const next = Arr.get(entries, index + ENTRY_STEP).pipe(
      Option.map((following) => following.from),
      Option.getOrElse(() => DURATION_IN_FRAMES),
    );
    return Array.from({ length: next - entry.from }, () => entry);
  }),
);

/** @hime5 video.moment.first-from */
const firstFrom = Arr.head(entries).pipe(
  Option.map((entry) => entry.from),
  Option.getOrElse(() => DURATION_IN_FRAMES),
);

export const momentAt = (frame: number): Option.Option<Moment> =>
  Arr.get(entryByFrame, frame - firstFrom).pipe(
    Option.map((entry) => ({
      line: entry.line,
      mora: entry.mora,
      lineFrom: entry.lineFrom,
      sounding: frame < entry.to,
    })),
  );
