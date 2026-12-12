import type { Instrumentation } from "next";

/**
 * Surface server errors in the Netlify function logs instead of the generic
 * "An unknown error has occurred" page. Message + route only, no secrets.
 */
export const onRequestError: Instrumentation.onRequestError = (err, request, context) => {
  const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  const stack = err instanceof Error ? err.stack?.split("\n").slice(0, 5).join(" | ") : "";
  console.error(
    `[request-error] ${request.method} ${request.path} (${context.routePath} ${context.routeType} ${context.renderSource}) :: ${message} :: ${stack}`,
  );
};
