import { String as Str, pipe } from "effect";
import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";

import { Body } from "#/mou-ikkai/body";
import { contentOf, hookOf, NOT_HOOK } from "#/mou-ikkai/content";
import { Counter } from "#/mou-ikkai/counter";
import { inverted, layouts, palettes, upright } from "#/mou-ikkai/look";
import type { Moment } from "#/mou-ikkai/moment";
import type { LyricsShot } from "#/mou-ikkai/storyboard";
import { Tape } from "#/mou-ikkai/tape";

/** @hime5 video.scene.speech */
const SPEECH = "語り";

const paletteOf = (shot: LyricsShot, moment: Moment): LyricsShot["palette"] => {
  if (shot.treatment === "loop" && pipe(moment.line.note, Str.startsWith(SPEECH))) {
    return "ash";
  }
  return shot.palette;
};

const polarityOf = (shot: LyricsShot, frame: number): string => {
  if (frame < shot.from + shot.lead) {
    return inverted;
  }
  return upright;
};

const layoutOf = (shot: LyricsShot, moment: Moment): string => {
  if (contentOf({ shot, moment }) === "hook") {
    return layouts[shot.hookLayout];
  }
  return layouts[shot.layout];
};

/** @hime5 video.scene.scene-props */
export type SceneProps = Readonly<{ shot: LyricsShot; moment: Moment; frame: number }>;

export const Scene = ({ shot, moment, frame }: SceneProps): ReactNode => {
  const hook = hookOf(moment);
  return (
    <AbsoluteFill className={`${palettes[paletteOf(shot, moment)]} ${polarityOf(shot, frame)}`}>
      <AbsoluteFill className={layoutOf(shot, moment)}>
        <Body shot={shot} moment={moment} />
      </AbsoluteFill>
      {hook > NOT_HOOK && <Counter hook={hook} />}
      {shot.treatment === "loop" && <Tape elapsed={frame - moment.lineFrom} />}
    </AbsoluteFill>
  );
};
