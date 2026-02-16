
import { httpRouter } from "convex/server";
import { auth } from "./auth";

const http = httpRouter();

http.route({
  pathPrefix: "/api/auth",
  method: "*",
  handler: async (ctx, request) => {
    return auth.handler(request);
  },
});

export default http;
