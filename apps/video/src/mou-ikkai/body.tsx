import { Match } from "effect";
import type { ReactNode } from "react";
import { random } from "remotion";

import { contentOf, moraText, sungInHook } from "#/mou-ikkai/content";
import { Glyphs } from "#/mou-ikkai/glyphs";
import { HookCard } from "#/mou-ikkai/hook-card";
import { LineText } from "#/mou-ikkai/line-text";
import type { Direction } from "#/mou-ikkai/line-text";
import type { Moment } from "#/mou-ikkai/moment";
import type { LyricsShot } from "#/mou-ikkai/storyboard";

/** @hime5 video.body.mask */
const MASK = "■";

/** @hime5 video.body.masked-share */
const MASKED_SHARE = 0.3;

/** @hime5 video.body.masked-section */
const MASKED_SECTION = "Break";

const chopText = (shot: LyricsShot, moment: Moment): string => {
  if (
    shot.section === MASKED_SECTION &&
    random(`${shot.section}-${String(shot.ordinal)}`) < MASKED_SHARE
  ) {
    return MASK;
  }
  return moraText(moment);
};

const directionOf = (shot: LyricsShot): Direction => {
  if (shot.layout === "vertical") {
    return "down";
  }
  return "across";
};

/** @hime5 video.body.body-props */
export type BodyProps = Readonly<{ shot: LyricsShot; moment: Moment }>;

export const Body = ({ shot, moment }: BodyProps): ReactNode =>
  Match.value(contentOf({ shot, moment })).pipe(
    Match.when("hook", () => (
      <HookCard sung={sungInHook(moment)} tiled={shot.hookLayout === "tile"} />
    )),
    Match.when("chop", () => <Glyphs text={chopText(shot, moment)} tone="sung" size="chop" />),
    Match.when("line", () => (
      <LineText line={moment.line} mora={moment.mora} direction={directionOf(shot)} />
    )),
    Match.exhaustive,
  );
