import { createFileRoute } from "@tanstack/react-router";
import { apiHandlers } from "@workspace/start/api-route";

import { api } from "#/api.server";

/** @hime5 wiki.api.route */
export const Route = createFileRoute("/api/$")({
  server: { handlers: apiHandlers(api) },
});
