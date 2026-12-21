// The Fifth Coconut Blog page for Express, Connect or plain Node servers. Do not edit: updates replace this file.
//
//   const panel = createBlogPanel({ …, authorize: (request, { req }) => req.session?.isAdmin === true });
//   app.use("/admin/blog/api", toNode(panel));

/** Turn the panel into a (req, res) handler. `authorize` gets the Node request as `context.req`. */
export function toNode(panel) {
  return async (req, res) => {
    try {
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
      let body;
      if (req.method !== "GET" && req.method !== "HEAD") {
        if (req.body !== undefined && !req.readable) body = typeof req.body === "string" || Buffer.isBuffer(req.body) ? String(req.body) : JSON.stringify(req.body); // read by a body parser before
        else {
          const parts = [];
          let size = 0;
          for await (const p of req) { size += p.length; if (size > 200_000) { res.statusCode = 413; res.end(); return; } parts.push(p); }
          body = Buffer.concat(parts).toString("utf8");
        }
      }
      const url = new URL(req.originalUrl ?? req.url, "http://localhost"); // originalUrl keeps the mount path in Express
      const answer = await panel.fetch(new Request(url, { method: req.method, headers, body }), { req, res });
      res.statusCode = answer.status;
      answer.headers.forEach((v, k) => res.setHeader(k, v));
      res.end(await answer.text());
    } catch {
      if (!res.headersSent) res.statusCode = 500;
      res.end();
    }
  };
}
