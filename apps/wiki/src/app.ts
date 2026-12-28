import { page, pages, verbatim } from "@r_masseater/plover";
import { Heading, Link, Main, Text } from "@r_masseater/plover/ui";

import { HomePage } from "#/home/index.ts";
import { messages } from "#/messages.ts";
import { WikiRoute } from "#/routes.ts";
import { SITE, SITE_HOST } from "#/site.ts";
import { theme } from "#/theme.ts";
import { WikiPage } from "#/wiki-page/index.ts";

const { text } = messages;

/**
 * @hime5 wiki.app.app
 * @stability experimental
 */
export const app = pages(WikiRoute, {
  pages: {
    Home: page(HomePage, {
      head: () => ({ title: verbatim(SITE.name), description: text("homeDescription") }),
    }),
    Page: page(WikiPage, {
      props: ({ params }) => ({ section: params.section, name: params.name }),
      head: ({ params }) => ({
        title: verbatim(params.name),
        description: text("pageDescription"),
      }),
    }),
  },
  notFound: {
    head: () => ({ title: text("notFound"), description: text("notFoundDescription") }),
    view: (html) =>
      Main(html, { width: "md", gap: "md" }).children(
        Heading(html, { level: 1 }).children(text("notFound")),
        Text(html.p).children(text("notFoundDescription")),
        Link(html, { href: "/" }).children(text("back")),
      ),
  },
  i18n: messages,
  theme,
  site: SITE,
  visibility: {
    origin: `https://${SITE_HOST}`,
    image: "/og.png",
    indexed: false,
    routes: ["/", "/wiki/:section/:name"],
  },
});
