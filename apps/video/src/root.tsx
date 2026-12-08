import type { ReactNode } from "react";
import type { AnyZodObject } from "remotion";
import { Composition } from "remotion";

import "#/styles.css";
import type { MouIkkaiProps } from "#/mou-ikkai";
import { DURATION_IN_FRAMES, FPS, MouIkkai } from "#/mou-ikkai";

/** @hime5 video.root.width */
const WIDTH = 1920;

/** @hime5 video.root.height */
const HEIGHT = 1080;

/** @hime5 video.root.default-props */
const defaultProps: MouIkkaiProps = { audio: "mou-ikkai-mix.wav" };

export const Root = (): ReactNode => (
  <Composition<AnyZodObject, MouIkkaiProps>
    id="MouIkkai"
    component={MouIkkai}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={defaultProps}
  />
);
