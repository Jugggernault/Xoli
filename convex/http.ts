
import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();

const methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"] as const;

methods.forEach((method) => {
  http.route({
    pathPrefix: "/api/auth",
    method: method,
    handler: (async (ctx: any, request: any) => {
      const res = await auth.handler(request);
      return res ?? new Response(null, { status: 404 });
    }) as any,
  });
});

export default http;
