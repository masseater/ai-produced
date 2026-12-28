import { Array as Arr, String as Str, pipe } from "effect";
import { expect, test } from "vite-plus/test";

import { MOST_CHARACTERS, passages } from "./passages.server.ts";

/** @hime5 wiki.passages-server.test.markdown-marks */
const MARKDOWN_MARKS = ["**", "](", "| ", " |", "## ", "```", "---"];

const hasMark = (excerpt: string): boolean =>
  pipe(
    MARKDOWN_MARKS,
    Arr.some((mark) => Str.includes(mark)(excerpt)),
  );

test("every passage of the wiki is short enough for the embedding model", () => {
  const tooLong = pipe(
    passages,
    Arr.filter(({ text }) => text.length > MOST_CHARACTERS),
    Arr.map(({ hit }) => hit.id),
  );

  expect(passages).not.toStrictEqual([]);
  expect(tooLong).toStrictEqual([]);
});

test("the excerpt shown in the results has the words of the passage and no Markdown marks", () => {
  const marked = pipe(
    passages,
    Arr.filter(({ hit }) => hasMark(hit.excerpt)),
    Arr.map(({ hit }) => hit),
  );
  const empty = pipe(
    passages,
    Arr.filter(({ hit }) => hit.excerpt === ""),
    Arr.map(({ hit }) => hit.id),
  );

  expect(marked).toStrictEqual([]);
  expect(empty).toStrictEqual([]);
});
