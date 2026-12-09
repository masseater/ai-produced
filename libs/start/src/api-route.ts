/** @hime5 start.api-route.request-handler */
export type RequestHandler = (context: Readonly<{ request: Request }>) => Promise<Response>;

/** @hime5 start.api-route.api-handlers */
export type ApiHandlers = Readonly<
  Record<"GET" | "POST" | "PUT" | "PATCH" | "DELETE", RequestHandler>
>;

export const apiHandlers = (
  app: Readonly<{ handle: (request: Request) => Promise<Response> }>,
): ApiHandlers => {
  const handle: RequestHandler = ({ request }) => app.handle(request);
  return { GET: handle, POST: handle, PUT: handle, PATCH: handle, DELETE: handle };
};
