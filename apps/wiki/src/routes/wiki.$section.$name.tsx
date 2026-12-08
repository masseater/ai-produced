import { createFileRoute } from "@tanstack/react-router";

import { WikiPage, loadWikiPage } from "#/wiki-page";

/** @hime5 wiki.wiki-section-name.route */
export const Route = createFileRoute("/wiki/$section/$name")({
  loader: ({ context, params }) =>
    loadWikiPage({ queryClient: context.queryClient, slug: `${params.section}/${params.name}` }),
  component: WikiPage,
});
