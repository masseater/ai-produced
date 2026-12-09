import { Audio } from "@remotion/media";
import { Option } from "effect";
import type { ReactNode } from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";

import { momentAt } from "#/mou-ikkai/moment";
import { Scene } from "#/mou-ikkai/scene";
import { shotAt } from "#/mou-ikkai/storyboard";

/** @hime5 video.mv.mou-ikkai-props */
export type MouIkkaiProps = Readonly<{ audio: string }>;

export const MouIkkai = ({ audio }: MouIkkaiProps): ReactNode => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  const moment = momentAt(frame);
  return (
    <AbsoluteFill className="bg-void">
      <Audio src={staticFile(audio)} />
      {shot.kind === "lyrics" && Option.isSome(moment) && (
        <Scene shot={shot} moment={moment.value} frame={frame} />
      )}
    </AbsoluteFill>
  );
};
