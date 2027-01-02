import { Array as Arr, Console, Effect, String as Str, pipe } from "effect";
import { Command } from "effect/cli";

import { ensureClosed, runScript } from "#/reaper.ts";
import { Machine, layer } from "#/task.ts";

/** @hime5 mou-ikkai.audition.timeout-seconds */
const TIMEOUT_SECONDS = 1800;

/** @hime5 mou-ikkai.audition.wav */
const WAV = ".wav";

/** @hime5 mou-ikkai.audition.here */
const here = `${import.meta.dirname}/../../../../songs/001-mou-ikkai/04-reaper`;

/** @hime5 mou-ikkai.audition.audition-wavs */
const auditionWavs = Effect.gen(function* auditionWavs() {
  const machine = yield* Machine;
  const out = machine.join(here, "render", "audition");
  const names = yield* machine.list(out);
  return pipe(
    names,
    Arr.filter(Str.endsWith(WAV)),
    Arr.sortBy(Str.Order),
    Arr.map((name) => machine.join(out, name)),
  );
});

const metricsOf = Effect.fn(function* metricsOf(wav: string) {
  const machine = yield* Machine;
  const { stdout } = yield* machine.output({
    command: "cargo",
    args: ["run", "-q", "--release", "-p", "audio", "--bin", "mix-metrics", "--", wav],
    cwd: machine.resolve(here, "..", "..", ".."),
  });
  return `${machine.basename(wav, WAV)}\t${Str.trim(stdout)}\n`;
});

/** @hime5 mou-ikkai.audition.clean */
const clean = Effect.gen(function* clean() {
  const machine = yield* Machine;
  yield* machine.makeDirectory(machine.join(here, "render", "audition"));
  const stale = yield* auditionWavs;
  yield* Effect.forEach(stale, machine.remove, { concurrency: 1 });
});

/** @hime5 mou-ikkai.audition.audition */
const audition = Effect.gen(function* audition() {
  const machine = yield* Machine;
  yield* clean;
  yield* ensureClosed({ cwd: here, doing: "auditioning" });
  yield* runScript({
    lua: machine.join(here, "audition.lua"),
    done: machine.join(here, "render", "audition-done.txt"),
    seconds: TIMEOUT_SECONDS,
    cwd: here,
  });
  const wavs = yield* auditionWavs;
  const lines = yield* Effect.forEach(wavs, metricsOf, { concurrency: 1 });
  const table = Arr.join(lines, "");
  yield* Console.log(Str.trimEnd(table));
  yield* machine.write(machine.join(here, "render", "audition", "metrics.tsv"), table);
});

/**
 * @hime5 mou-ikkai.audition.command
 * @internal
 */
export const auditionCommand = Command.make("audition", {}, () => audition).pipe(
  Command.provide(layer),
);
