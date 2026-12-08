import { createFileRoute } from "@tanstack/react-router";

import { HomePage, loadHomePage } from "#/home";

/** @hime5 wiki.index.route */
export const Route = createFileRoute("/")({
  loader: ({ context }) => loadHomePage(context.queryClient),
  component: HomePage,
});
