import { defineMessages } from "@r_masseater/plover";

import { SITE } from "#/site.ts";

/**
 * @hime5 wiki.messages.messages
 * @stability experimental
 */
export const messages = defineMessages({
  locales: ["ja"],
  defaultLocale: "ja",
  messages: {
    homeDescription: {
      ja: SITE.description,
    },
    pageDescription: { ja: "分析wikiのページ。" },
    notFound: { ja: "ページが見つかりません" },
    notFoundDescription: { ja: "このアドレスには分析wikiのページがありません。" },
    back: { ja: "一覧に戻る" },
    search: { ja: "検索" },
    searchLabel: { ja: "wikiを検索" },
    searchPlaceholder: { ja: "例: 低域が厚くて音圧が高い曲" },
    noPages: { ja: "ページはまだありません" },
    noHits: { ja: "当てはまる節はありません" },
    table: { ja: "表" },
  },
});
