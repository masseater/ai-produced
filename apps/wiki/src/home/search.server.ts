import { runner } from "@r_masseater/workers-otel/workers-tracing/effect";
import { runWorkersAi } from "@r_masseater/workers-otel/workers-tracing/workers-ai";
import { env } from "cloudflare:workers";
import {
  Array as Arr,
  Context,
  Duration,
  Effect,
  Layer,
  Number as Num,
  Option,
  Order,
  Schema,
  String as Str,
  Struct,
  pipe,
} from "effect";
import { fromMarkdown } from "mdast-util-from-markdown";

import type { PageSummary } from "#/content";
import { wikiPages } from "#/content/index.server";

/** @hime5 wiki.search-server.model */
const MODEL = "@cf/google/embeddinggemma-2";

/** @hime5 wiki.search-server.caller */
const CALLER = "ai-produced.wiki.search";

/** @hime5 wiki.search-server.batch-size */
const BATCH_SIZE = 50;

/** @hime5 wiki.search-server.document-prefix */
const DOCUMENT_PREFIX = "title: ";

/** @hime5 wiki.search-server.query-prefix */
const QUERY_PREFIX = "task: search result | query: ";

/** @hime5 wiki.search-server.result-limit */
const RESULT_LIMIT = 10;

/** @hime5 wiki.search-server.section-depth */
const SECTION_DEPTH = 2;

/** @hime5 wiki.search-server.section-prefix */
const SECTION_PREFIX = "## ";

/** @hime5 wiki.search-server.start-offset */
const START_OFFSET = 0;

/** @hime5 wiki.search-server.next-boundary */
const NEXT_BOUNDARY = 1;

/** @hime5 wiki.search-server.passage */
export type Passage = Readonly<{
  id: string;
  section: PageSummary["section"];
  name: string;
  title: string;
  text: string;
}>;
/** @hime5 wiki.search-server.search-hit */
export type SearchHit = Passage & Readonly<{ score: number }>;
/** @hime5 wiki.search-server.vector */
type Vector = readonly number[];

/** @hime5 wiki.search-server.embedding */
const Embedding = Schema.Struct({ embedding: Schema.Array(Schema.Finite) });

/** @hime5 wiki.search-server.embeddings */
const Embeddings = Schema.Struct({ data: Schema.Array(Embedding) });

const sectionText = (slice: string): string => {
  const trimmed = Str.trim(slice);
  if (Str.startsWith(SECTION_PREFIX)(trimmed)) {
    return Str.trim(Str.slice(SECTION_PREFIX.length)(trimmed));
  }
  return trimmed;
};

const startOffsetOf = (
  position: Readonly<{ start: Readonly<{ offset?: number | undefined }> }> | undefined,
): Option.Option<number> =>
  pipe(
    Option.fromUndefinedOr(position),
    Option.flatMap(({ start }) => Option.fromUndefinedOr(start.offset)),
  );

const sectionsOf = (body: string): readonly string[] => {
  const starts = pipe(
    fromMarkdown(body).children,
    Arr.filter((node) => node.type === "heading" && node.depth === SECTION_DEPTH),
    Arr.map((node) => startOffsetOf(node.position)),
    Arr.getSomes,
  );
  const boundaries = Arr.dedupe([START_OFFSET, ...starts, body.length]);
  return pipe(
    Arr.dropRight(boundaries, NEXT_BOUNDARY),
    Arr.map((start, index) => Str.slice(start, boundaries[index + NEXT_BOUNDARY])(body)),
    Arr.map(sectionText),
    Arr.filter(Str.isNonEmpty),
  );
};

const passagesOf = (page: PageSummary & Readonly<{ body: string }>): readonly Passage[] =>
  pipe(
    sectionsOf(page.body),
    Arr.map((text, index) => ({
      id: `${page.slug}#${index}`,
      section: page.section,
      name: page.name,
      title: page.title,
      text,
    })),
  );

/** @hime5 wiki.search-server.passages */
const passages: readonly Passage[] = pipe(wikiPages, Arr.flatMap(passagesOf));

const runEmbedding = (batch: readonly string[]): Effect.Effect<readonly Vector[]> =>
  runWorkersAi({
    operation: "embeddings",
    model: MODEL,
    caller: CALLER,
    call: (options) => env.AI.run(MODEL, { input: [...batch] }, options),
  }).pipe(
    Effect.flatMap(Schema.decodeUnknownEffect(Embeddings)),
    Effect.map(({ data }) =>
      pipe(
        data,
        Arr.map(({ embedding }) => embedding),
      ),
    ),
    Effect.orDie,
  );

const embed = (texts: readonly string[]): Effect.Effect<readonly Vector[]> =>
  Effect.forEach(Arr.chunksOf(texts, BATCH_SIZE), runEmbedding, { concurrency: 1 }).pipe(
    Effect.map(Arr.flatten),
  );

class PassageIndex extends Context.Service<
  PassageIndex,
  { readonly vectors: Effect.Effect<readonly Vector[]> }
>()("wiki/home/search.server/PassageIndex") {}

/** @hime5 wiki.search-server.build-vectors */
const buildVectors = embed(
  pipe(
    passages,
    Arr.map((passage) => `${DOCUMENT_PREFIX}${passage.title} | text: ${passage.text}`),
  ),
);

/** @hime5 wiki.search-server.passage-index-live */
const passageIndexLive = Layer.effect(
  PassageIndex,
  buildVectors.pipe(
    Effect.cachedInvalidateWithTTL(Duration.infinity),
    Effect.map(([vectors, invalidate]) =>
      PassageIndex.of({ vectors: vectors.pipe(Effect.onError(() => invalidate)) }),
    ),
  ),
);

const runSearch = runner(passageIndexLive);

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
  runSearch(
    Effect.gen(function* search() {
      const index = yield* PassageIndex;
      const vectors = yield* index.vectors;
      const [queryVector = []] = yield* embed([`${QUERY_PREFIX}${query}`]);
      return rank(queryVector, vectors);
    }).pipe(Effect.withSpan("wiki.search")),
  );

/** @hime5 wiki.search-server.page-summaries */
export const pageSummaries: readonly PageSummary[] = pipe(
  wikiPages,
  Arr.map((page) => Struct.omit(page, ["body"])),
);
