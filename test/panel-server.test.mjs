// node --test connector/test
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createBlogPanel } from "../skills/setup-blog-writer/panel/core/server.mjs";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const calls = [];
const answer = (status, data) => { calls.length = 0; globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return new Response(JSON.stringify(data), { status }); }; };
const panel = (over = {}) => createBlogPanel({ brand: "acme", key: "tfcp_secret\n", basePath: "/admin/blog/api/", dashboard: "https://tfc.test/", authorize: () => true, ...over });
const req = (path, init) => new Request(`https://acme.test${path}`, init);
const POST = { method: "POST", headers: { "X-TFC-Blog": "1" }, body: "{}" };

test("needs the project's admin check, and refuses everyone it does not clearly allow", async () => {
  assert.throws(() => panel({ authorize: undefined }), /authorize/);
  answer(200, { ok: true });
  for (const authorize of [() => false, () => undefined, () => "yes", () => new Response("", { status: 302 }), async () => { throw new Error("db down"); }])
    assert.equal((await panel({ authorize }).fetch(req("/admin/blog/api"))).status, 401);
  assert.equal(calls.length, 0);
});

test("passes on listed calls with the key, and never shows the key", async () => {
  answer(200, { ideas: [] });
  const r = await panel().fetch(req("/admin/blog/api?x=1", { headers: { cookie: "session=private" } }));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.equal(calls[0].url, "https://tfc.test/api/brands/acme/blog-panel");
  assert.equal(calls[0].init.headers.Authorization, "Bearer tfcp_secret");
  assert.ok(!JSON.stringify(calls[0].init).includes("private")); // the admin's session stays here
  assert.ok(!(await r.text()).includes("tfcp_"));
  assert.equal((await panel().fetch(req("/admin/blog/api/ideas/bi_1/approve", POST))).status, 200);
  assert.equal(calls[1].url, "https://tfc.test/api/brands/acme/blog-panel/ideas/bi_1/approve");
  for (const action of ["start", "live"]) assert.equal((await panel().fetch(req(`/admin/blog/api/ideas/bi_1/${action}`, POST))).status, 200, action);
});

test("passes on nothing else", async () => {
  answer(200, {});
  for (const [path, init] of [["/admin/blog/api/ideas/a/unknown", POST], ["/admin/blog/api/ideas/..%2f..%2fknowledge"], ["/admin/blog/api/../../../knowledge"],
    ["/admin/blog/apikeys"], ["/admin/blog/api/research"], ["/admin/blog/api/ideas/a", { method: "DELETE" }]])
    assert.equal((await panel().fetch(req(path, init))).status, 404, path);
  assert.equal(calls.length, 0);
});

test("refuses posts from other websites, and long ones", async () => {
  answer(200, {});
  assert.equal((await panel().fetch(req("/admin/blog/api/research", { method: "POST", body: "{}" }))).status, 403);
  assert.equal((await panel().fetch(req("/admin/blog/api/research", { ...POST, headers: { "X-TFC-Blog": "1", "Sec-Fetch-Site": "cross-site" } }))).status, 403);
  assert.equal((await panel().fetch(req("/admin/blog/api/research", { ...POST, body: "x".repeat(70_000) }))).status, 413);
  assert.equal(calls.length, 0);
});

test("says what is wrong without mixing it up with the admin's own sign-in", async () => {
  assert.equal((await (await panel({ key: undefined }).fetch(req("/admin/blog/api"))).json()).code, "no_key");
  answer(401, { error: "no" });
  let r = await panel().fetch(req("/admin/blog/api"));
  assert.deepEqual([r.status, (await r.json()).code], [502, "key_refused"]);
  globalThis.fetch = async () => { throw new Error("offline"); };
  r = await panel().fetch(req("/admin/blog/api"));
  assert.deepEqual([r.status, (await r.json()).code], [502, "unreachable"]);
  answer(422, { error: "There are open comments." });
  r = await panel().fetch(req("/admin/blog/api/ideas/a/approve", POST));
  assert.deepEqual([r.status, (await r.json()).error], [422, "There are open comments."]);
});
