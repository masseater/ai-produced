import { Option } from "effect";

import { SIXTEENTHS_PER_BAR, SIXTEENTHS_PER_BEAT } from "#/mou-ikkai/song";
import type { Section } from "#/mou-ikkai/song";

/** @hime5 video.plan.treatment */
export type Treatment = "loop" | "verse" | "build" | "chorus" | "chop" | "bridge";
/** @hime5 video.plan.palette-name */
export type PaletteName = "ink" | "paper" | "rec" | "signal" | "ash";
/** @hime5 video.plan.layout-name */
export type LayoutName = "center" | "topLeft" | "bottomRight" | "vertical" | "tile";
/** @hime5 video.plan.layout-by */
export type LayoutBy = "cut" | "bar" | "line";
/** @hime5 video.plan.silence */
export type Silence = "none" | "lastBeat" | "lastBar";

/** @hime5 video.plan.plan */
export type Plan = Readonly<{
  treatment: Treatment;
  palettes: readonly PaletteName[];
  layouts: readonly LayoutName[];
  layoutBy: LayoutBy;
  grid: readonly (readonly [fromBar: number, step: number])[];
  lineCuts: boolean;
  voiceCuts: boolean;
  leadEvery: number;
  silence: Silence;
  tileFromBar: number;
}>;

/** @hime5 video.plan.first */
export const FIRST = 0;

/** @hime5 video.plan.next */
export const NEXT = 1;

/** @hime5 video.plan.no-lead */
export const NO_LEAD = 0;

/** @hime5 video.plan.lead-frames */
export const LEAD_FRAMES = 2;

/** @hime5 video.plan.sixteenth */
const SIXTEENTH = 1;

/** @hime5 video.plan.eighth */
const EIGHTH = 2;

/** @hime5 video.plan.half-note */
const HALF_NOTE = EIGHTH * SIXTEENTHS_PER_BEAT;

/** @hime5 video.plan.build-halves-from-bar */
const BUILD_HALVES_FROM_BAR = 2;

/** @hime5 video.plan.build-beats-from-bar */
const BUILD_BEATS_FROM_BAR = 4;

/** @hime5 video.plan.break-sixteenths-from-bar */
const BREAK_SIXTEENTHS_FROM_BAR = 4;

/** @hime5 video.plan.extension-from-bar */
const EXTENSION_FROM_BAR = 16;

/** @hime5 video.plan.never */
const NEVER = Number.POSITIVE_INFINITY;

/** @hime5 video.plan.closure */
export const CLOSURE = "closure";

/** @hime5 video.plan.still */
const still: Omit<Plan, "treatment" | "palettes"> = {
  layouts: ["center"],
  layoutBy: "cut",
  grid: [],
  lineCuts: true,
  voiceCuts: false,
  leadEvery: NO_LEAD,
  silence: "none",
  tileFromBar: NEVER,
};

/** @hime5 video.plan.verse */
const verse: Plan = {
  ...still,
  treatment: "verse",
  palettes: ["ink"],
  layouts: ["topLeft", "center", "bottomRight", "vertical"],
  layoutBy: "line",
};

/** @hime5 video.plan.build */
const build: Plan = {
  ...still,
  treatment: "build",
  palettes: ["ink", "paper"],
  layouts: ["center", "topLeft", "bottomRight"],
  grid: [
    [FIRST, SIXTEENTHS_PER_BAR],
    [BUILD_HALVES_FROM_BAR, HALF_NOTE],
    [BUILD_BEATS_FROM_BAR, SIXTEENTHS_PER_BEAT],
  ],
  silence: "lastBeat",
};

/** @hime5 video.plan.chorus */
const chorus: Plan = {
  ...still,
  treatment: "chorus",
  palettes: ["ink", "paper", "rec", "paper"],
  layouts: ["center", "vertical", "topLeft", "bottomRight"],
  layoutBy: "bar",
  grid: [[FIRST, SIXTEENTHS_PER_BEAT]],
  lineCuts: false,
  leadEvery: SIXTEENTHS_PER_BAR,
};

/** @hime5 video.plan.chop */
const chop: Plan = {
  ...still,
  treatment: "chop",
  palettes: ["rec", "ink"],
  layouts: ["center", "topLeft", "bottomRight", "vertical"],
  grid: [[FIRST, EIGHTH]],
  lineCuts: false,
  voiceCuts: true,
  leadEvery: SIXTEENTHS_PER_BEAT,
};

/** @hime5 video.plan.plans */
const plans: Readonly<Record<string, Plan>> = {
  Intro: { ...still, treatment: "loop", palettes: ["ink"] },
  A1: verse,
  B1: build,
  Chorus1: chorus,
  Drop1: chop,
  A2: verse,
  B2: build,
  Chorus2: { ...chorus, palettes: ["ink", "paper", "rec", "signal"] },
  Bridge: { ...still, treatment: "bridge", palettes: ["ink"] },
  Break: {
    ...chop,
    palettes: ["rec", "ink", "paper"],
    grid: [
      [FIRST, EIGHTH],
      [BREAK_SIXTEENTHS_FROM_BAR, SIXTEENTH],
    ],
    silence: "lastBar",
  },
  LastChorus: {
    ...chorus,
    palettes: ["ink", "paper", "rec", "signal"],
    grid: [
      [FIRST, SIXTEENTHS_PER_BEAT],
      [EXTENSION_FROM_BAR, EIGHTH],
    ],
    tileFromBar: EXTENSION_FROM_BAR,
  },
  Outro: { ...still, treatment: "loop", palettes: ["ink"] },
};

/** @hime5 video.plan.silence-lengths */
export const silenceLengths: Readonly<Record<Silence, number>> = {
  none: 0,
  lastBeat: SIXTEENTHS_PER_BEAT,
  lastBar: SIXTEENTHS_PER_BAR,
};

export const planOf = (section: Section): Plan =>
  Option.fromNullishOr(plans[section.name]).pipe(Option.getOrThrow);
