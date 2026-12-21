// The Fifth Coconut Blog page, server part. Do not edit: updates replace this file. (tfc-blog 1.1.0)
//
// The browser never talks to The Fifth Coconut. It calls this handler on the brand's own server, which
//   1. lets only signed-in admins through (`authorize`, the project's own admin check),
//   2. passes on only the few calls listed in ROUTES,
//   3. adds the panel key, which stays on the server.
//
// It uses the web-standard Request and Response (Cloudflare Workers, Next.js, Astro, SvelteKit, Remix, Hono, Bun, Deno).
// For Express or plain Node, wrap it with node.mjs.

/** This page's version. The Fifth Coconut is told it, so it can say when a newer one exists. */
export const PANEL_VERSION = "1.1.0";

/** The only calls that are passed on. */
const ROUTES = [
  ["GET", /^$/],
  ["GET", /^\/ideas\/[\w-]{1,80}$/],
  ["POST", /^\/research$/],
  ["POST", /^\/ideas\/[\w-]{1,80}\/(decide|draft|comments|revise|approve|publish|start|live)$/],
  ["POST", /^\/ideas\/[\w-]{1,80}\/comments\/[\w-]{1,80}\/delete$/],
];
const MAX_BODY = 60_000;
const TIMEOUT_MS = 20_000;

const json = (status, data) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
});

/**
 * @param {object} o
 * @param {string} o.brand      the brand id (.fifthcoconut/config.json)
 * @param {string | undefined} o.key  the panel key, from the server's secret TFC_BLOG_KEY. Never put it in a file that is committed.
 * @param {string} o.basePath   where this handler is mounted, e.g. "/admin/blog/api"
 * @param {(request: Request, context?: any) => unknown} o.authorize  the project's own admin check; anything but true refuses
 * @param {string} [o.dashboard]
 */
export function createBlogPanel({ brand, key, basePath, authorize, dashboard = "https://app.fifthcoconut.com" }) {
  if (typeof authorize !== "function") throw new Error("tfc-blog: authorize (the project's own admin check) is required.");
  if (!brand || !basePath) throw new Error("tfc-blog: brand and basePath are required.");
  const base = `/${String(basePath).replace(/^\/+|\/+$/g, "")}`;
  const target = `${dashboard.replace(/\/+$/, "")}/api/brands/${encodeURIComponent(brand)}/blog-panel`;

  return {
    /** Answer one request. Always returns a Response. */
    async fetch(request, context) {
      let allowed = false;
      try { allowed = (await authorize(request, context)) === true; } catch { allowed = false; }
      if (!allowed) return json(401, { code: "signed_out", error: "Sign in to the admin panel." });

      const { pathname } = new URL(request.url);
      if (pathname !== base && !pathname.startsWith(`${base}/`)) return json(404, { code: "not_found", error: "Not found." });
      const path = pathname.slice(base.length).replace(/\/+$/, "");
      if (!ROUTES.some(([m, re]) => m === request.method && re.test(path))) return json(404, { code: "not_found", error: "Not found." });

      let body;
      if (request.method === "POST") {
        // Another website can't add this header without this server's permission, so it can't use the admin's session.
        const site = request.headers.get("sec-fetch-site");
        if (request.headers.get("x-tfc-blog") !== "1" || (site && site !== "same-origin")) return json(403, { code: "refused", error: "Refused." });
        body = await request.text();
        if (body.length > MAX_BODY) return json(413, { code: "too_long", error: "Too long." });
      }
      if (!key) return json(503, { code: "no_key", error: "The Blog page has no key yet (TFC_BLOG_KEY)." });

      let answer, data;
      try {
        answer = await fetch(target + path, {
          method: request.method, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS), body: body === undefined ? undefined : body || "{}",
          headers: { Authorization: `Bearer ${String(key).trim()}`, Accept: "application/json", "X-TFC-Blog-Panel": PANEL_VERSION, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
        });
        data = await answer.json();
      } catch {
        return json(502, { code: "unreachable", error: "The Fifth Coconut can't be reached right now." });
      }
      // 401 means the key is no longer valid, not that this admin is signed out
      if (answer.status === 401) return json(502, { code: "key_refused", error: "The Fifth Coconut refused this page's key." });
      if (answer.status >= 500) return json(502, { code: "unreachable", error: "The Fifth Coconut can't answer right now." });
      return json(answer.status, data);
    },
  };
}
