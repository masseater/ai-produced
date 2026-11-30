import { runWorkersAi } from "@r_masseater/masseater-utils/workers-tracing/workers-ai";
import { env } from "cloudflare:workers";
import {
  Array as Arr,
  Context,
  Duration,
  Effect,
  Layer,
  ManagedRuntime,
  Number as Num,
  Order,
  String as Str,
  Struct,
  pipe,
} from "effect";

import type { PageSummary } from "#/shared/content";
import { wikiPages } from "#/shared/content/index.server";

const MODEL = "@cf/google/embeddinggemma-300m";

const CALLER = "ai-produced.wiki.search";
const BATCH_SIZE = 50;
const DOCUMENT_PREFIX = "title: ";
const QUERY_PREFIX = "task: search result | query: ";
const RESULT_LIMIT = 10;
const SECTION_PATTERN = /^## /mu;

type Passage = Readonly<{
  id: string;
  section: PageSummary["section"];
  name: string;
  title: string;
  text: string;
}>;
export type SearchHit = Passage & Readonly<{ score: number }>;
type Vector = readonly number[];

const passagesOf = (page: PageSummary & Readonly<{ body: string }>): readonly Passage[] =>
  pipe(
    page.body,
    Str.split(SECTION_PATTERN),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
    Arr.map((text, index) => ({
      id: `${page.slug}#${index}`,
      section: page.section,
      name: page.name,
      title: page.title,
      text,
    })),
  );

const passages: readonly Passage[] = pipe(wikiPages, Arr.flatMap(passagesOf));

const runEmbedding = (batch: readonly string[]): Effect.Effect<readonly Vector[]> =>
  runWorkersAi({
    operation: "embeddings",
    model: MODEL,
    caller: CALLER,
    call: (options) => env.AI.run(MODEL, { text: [...batch] }, options),
  }).pipe(
    Effect.map((output) => output.data),
    Effect.orDie,
  );

const embed = (texts: readonly string[]): Effect.Effect<readonly Vector[]> =>
  Effect.forEach(Arr.chunksOf(texts, BATCH_SIZE), runEmbedding, { concurrency: 1 }).pipe(
    Effect.map(Arr.flatten),
  );

class PassageIndex extends Context.Service<
  PassageIndex,
  { readonly vectors: Effect.Effect<readonly Vector[]> }
>()("wiki/pages/home/api/search.server/PassageIndex") {}

const buildVectors = embed(
  pipe(
    passages,
    Arr.map((passage) => `${DOCUMENT_PREFIX}${passage.title} | text: ${passage.text}`),
  ),
);

const passageIndexLive = Layer.effect(
  PassageIndex,
  Effect.cachedInvalidateWithTTL(buildVectors, Duration.infinity).pipe(
    Effect.map(([vectors, invalidate]) =>
      PassageIndex.of({ vectors: vectors.pipe(Effect.onError(() => invalidate)) }),
    ),
  ),
);

const runtime = ManagedRuntime.make(passageIndexLive);

const dot = (left: Vector, right: Vector): number =>
  Num.sumAll(Arr.zipWith(left, right, (leftValue, rightValue) => leftValue * rightValue));

const cosine = (left: Vector, right: Vector): number =>
  dot(left, right) / Math.sqrt(dot(left, left) * dot(right, right));

const byScore = Order.flip(Order.mapInput(Num.Order, (hit: SearchHit) => hit.score));

const rank = (queryVector: Vector, vectors: readonly Vector[]): readonly SearchHit[] =>
  Arr.take(
    Arr.sort(
      Arr.zipWith(passages, vectors, (passage, vector) => ({
        ...passage,
        score: cosine(queryVector, vector),
      })),
      byScore,
    ),
    RESULT_LIMIT,
  );

export const searchPages = (query: string): Promise<readonly SearchHit[]> =>
  runtime.runPromise(
    Effect.gen(function* search() {
      const index = yield* PassageIndex;
      const vectors = yield* index.vectors;
      const [queryVector = []] = yield* embed([`${QUERY_PREFIX}${query}`]);
      return rank(queryVector, vectors);
    }).pipe(Effect.withSpan("wiki.search")),
  );

export const pageSummaries: readonly PageSummary[] = pipe(
  wikiPages,
  Arr.map((page) => Struct.omit(page, ["body"])),
);
