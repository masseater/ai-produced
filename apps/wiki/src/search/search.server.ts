import { runWorkersAi } from "@r_masseater/workers-otel/workers-tracing/workers-ai";
import { env } from "cloudflare:workers";
import {
  Array as Arr,
  Context,
  Effect,
  Layer,
  Number as Num,
  Option,
  Order,
  Ref,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { fromMarkdown } from "mdast-util-from-markdown";

import { wikiPages } from "#/content/index.server.ts";
import type { WikiPage } from "#/content/index.ts";

import { RESULT_LIMIT, SearchPages } from "./search-pages.ts";
import type { SearchHit } from "./search-pages.ts";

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

/** @hime5 wiki.search-server.section-depth */
const SECTION_DEPTH = 2;

/** @hime5 wiki.search-server.section-prefix */
const SECTION_PREFIX = "## ";

/** @hime5 wiki.search-server.start-offset */
const START_OFFSET = 0;

/** @hime5 wiki.search-server.next-boundary */
const NEXT_BOUNDARY = 1;

type Passage = Omit<SearchHit, "score">;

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

const passagesOf = (page: WikiPage): readonly Passage[] =>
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

/** @hime5 wiki.search-server.build-vectors */
const buildVectors = embed(
  pipe(
    passages,
    Arr.map((passage) => `${DOCUMENT_PREFIX}${passage.title} | text: ${passage.text}`),
  ),
);

export class PassageIndex extends Context.Service<
  PassageIndex,
  { readonly vectors: Effect.Effect<readonly Vector[]> }
>()("wiki/search/search.server/PassageIndex") {}

/** @hime5 wiki.search-server.passage-index-layer */
export const passageIndexLayer = Layer.effect(
  PassageIndex,
  Effect.gen(function* passageIndex() {
    const stored = yield* Ref.make(Option.none<readonly Vector[]>());
    const vectors = Ref.get(stored).pipe(
      Effect.flatMap(
        Option.match({
          onSome: Effect.succeed,
          onNone: () =>
            buildVectors.pipe(Effect.tap((built) => Ref.set(stored, Option.some(built)))),
        }),
      ),
    );
    return PassageIndex.of({ vectors });
  }),
);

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

/**
 * @hime5 wiki.search-server.search-pages-live
 * @stability experimental
 */
export const SearchPagesLive = SearchPages.toLayer(
  Effect.gen(function* build() {
    const index = yield* PassageIndex;
    return ({ text }: Readonly<{ text: string }>): Effect.Effect<readonly SearchHit[]> =>
      Effect.gen(function* search() {
        const vectors = yield* index.vectors;
        const [queryVector = []] = yield* embed([`${QUERY_PREFIX}${text}`]);
        return rank(queryVector, vectors);
      });
  }),
);
