import { QueryClient } from "@tanstack/react-query";
import { Router } from "@tanstack/react-router";
import type { AnyRoute } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

export const createQueryRouter = <TRouteTree extends AnyRoute>(
  routeTree: TRouteTree,
): Router<TRouteTree> => {
  const queryClient = new QueryClient();
  const router = new Router({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });
  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
};
