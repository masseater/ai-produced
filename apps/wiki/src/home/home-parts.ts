import { verbatim } from "@r_masseater/plover";
import { Button, Cluster, FilterForm, Input, Stack, Text, Link } from "@r_masseater/plover/ui";
import { String as Str } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { PageSummary } from "#/content/index.ts";
import { messages } from "#/messages.ts";
import type { SearchHit } from "#/search/index.ts";
import { pageHref } from "#/wiki-page/index.ts";

import { HomeMessage } from "./home-message.ts";

/** @hime5 wiki.home-page.excerpt-length */
const EXCERPT_LENGTH = 160;

/** @hime5 wiki.home-page.start */
const START = 0;

type HomeMsg = typeof HomeMessage.Type;

/** @stability experimental */
export const pageItem = <Msg>(html: Html.H<Msg>, page: PageSummary): View.Content<Msg> =>
  Cluster(html.li, { gap: "sm" })
    .key(page.slug)
    .children(
      Link(html, { href: pageHref(page) }).children(verbatim(page.title)),
      Text(html.span, { quiet: true, size: "sm" }).children(verbatim(page.artist)),
    );

/** @stability experimental */
export const hitItem = <Msg>(html: Html.H<Msg>, hit: SearchHit): View.Content<Msg> => {
  const excerpt = verbatim(Str.slice(START, EXCERPT_LENGTH)(hit.text));
  return Stack(html.li, { gap: "xs" })
    .key(hit.id)
    .children(
      Link(html, { href: pageHref(hit) }).children(verbatim(hit.title)),
      Text(html.p, { quiet: true, size: "sm" }).children(excerpt),
    );
};

/** @stability experimental */
export const searchForm = (html: Html.H<HomeMsg>, draft: string): View.Content<HomeMsg> => {
  const input = Input(html, {
    label: messages.text("searchLabel"),
    autocomplete: "off",
    kind: "search",
    name: "text",
    value: draft,
    placeholder: messages.text("searchPlaceholder"),
    onUpdate: (text) => HomeMessage.EditedQuery({ text }),
  });
  const submit = Button(html, { props: { type: "submit" } }).children(messages.text("search"));
  return FilterForm(html, { onSubmit: HomeMessage.SubmittedQuery(), children: [input, submit] });
};
