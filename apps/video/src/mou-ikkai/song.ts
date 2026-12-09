import data from "#/mou-ikkai/generated/mou-ikkai.json";

/** @hime5 video.song.mora */
export type Mora = Readonly<{
  text: string;
  kind: string;
  start: number;
  length: number;
  hook: number;
}>;

/** @hime5 video.song.word */
export type Word = Readonly<{ text: string; morae: readonly number[] }>;

/** @hime5 video.song.line */
export type Line = Readonly<{
  section: string;
  index: number;
  text: string;
  note: string;
  words: readonly Word[];
  morae: readonly Mora[];
}>;

/** @hime5 video.song.section */
export type Section = Readonly<{ name: string; startBar: number; bars: number }>;

/** @hime5 video.song.song-shape */
export type Song = Readonly<{
  bpm: number;
  beatsPerBar: number;
  bars: number;
  hooks: number;
  sections: readonly Section[];
  lines: readonly Line[];
}>;

/** @hime5 video.song.song */
export const song: Song = data;

/** @hime5 video.song.fps */
export const FPS = 48;

/** @hime5 video.song.sixteenths-per-beat */
export const SIXTEENTHS_PER_BEAT = 4;

/** @hime5 video.song.sixteenths-per-bar */
export const SIXTEENTHS_PER_BAR = SIXTEENTHS_PER_BEAT * song.beatsPerBar;

/** @hime5 video.song.seconds-per-minute */
const SECONDS_PER_MINUTE = 60;

/** @hime5 video.song.frames-per-sixteenth */
const FRAMES_PER_SIXTEENTH = (FPS * SECONDS_PER_MINUTE) / song.bpm / SIXTEENTHS_PER_BEAT;

export const frameOf = (sixteenth: number): number => Math.round(sixteenth * FRAMES_PER_SIXTEENTH);

/** @hime5 video.song.duration-in-frames */
export const DURATION_IN_FRAMES = frameOf(song.bars * SIXTEENTHS_PER_BAR);
