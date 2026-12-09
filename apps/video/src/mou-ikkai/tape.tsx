import { Array as Arr, pipe } from "effect";
import type { ReactNode } from "react";

import { FPS, frameOf, SIXTEENTHS_PER_BAR } from "#/mou-ikkai/song";

/** @hime5 video.tape.loop-bars */
const LOOP_BARS = 2;

/** @hime5 video.tape.loop-frames */
const LOOP_FRAMES = frameOf(SIXTEENTHS_PER_BAR * LOOP_BARS);

/** @hime5 video.tape.eighths */
const EIGHTHS = 16;

/** @hime5 video.tape.tenths */
const TENTHS = 10;

/** @hime5 video.tape.decimals */
const DECIMALS = 1;

/** @hime5 video.tape.start */
const START = 0;

/** @hime5 video.tape.segments */
const SEGMENTS = Array.from({ length: EIGHTHS }, (_slot, eighth) => ({
  id: `e${String(eighth)}`,
  until: frameOf((SIXTEENTHS_PER_BAR * LOOP_BARS * eighth) / EIGHTHS),
}));

const clock = (frames: number): string =>
  `0:0${(Math.floor((frames * TENTHS) / FPS) / TENTHS).toFixed(DECIMALS)}`;

const fillOf = (until: number, played: number): string => {
  if (until < played) {
    return "bg-(--fg)";
  }
  return "bg-(--dim)";
};

/** @hime5 video.tape.tape-props */
export type TapeProps = Readonly<{ elapsed: number }>;

export const Tape = ({ elapsed }: TapeProps): ReactNode => {
  const played = Math.max(elapsed, START) % LOOP_FRAMES;
  return (
    <>
      <div className="absolute bottom-36 left-30 font-sans text-4xl font-normal text-(--fg) tabular-nums">
        {`▶ ${clock(played)} / ${clock(LOOP_FRAMES)}`}
      </div>
      <div className="absolute bottom-30 left-30 flex w-420 gap-1">
        {pipe(
          SEGMENTS,
          Arr.map(({ id, until }) => (
            <div key={id} className={`h-1 flex-1 ${fillOf(until, played)}`} />
          )),
        )}
      </div>
    </>
  );
};
