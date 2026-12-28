import { Array as Arr, pipe } from "effect";
import { expect, test } from "vite-plus/test";

import { MOST_CHARACTERS, passages } from "./passages.server.ts";

test("every passage of the wiki is short enough for the embedding model", () => {
  const tooLong = pipe(
    passages,
    Arr.filter(({ text }) => text.length > MOST_CHARACTERS),
    Arr.map(({ id }) => id),
  );

  expect(passages).not.toStrictEqual([]);
  expect(tooLong).toStrictEqual([]);
});
