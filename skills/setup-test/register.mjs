#!/usr/bin/env node
// Register (or update) this project's test environment with The Fifth Coconut, from .fifthcoconut/test.json.
// Usage (from the project root): node register.mjs
// Sends only test.json's description of the setup (address, hosting, how it deploys, protection, data, services, open
// steps). Never code, never secrets. The key is read from .fifthcoconut/key and never printed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SECRET_TEXT, apiUrl, findProject, readConfig, readKey, readTest, tfcDir } from "../../lib/project.mjs";

const fail = (msg) => { console.error(`Not registered: ${msg}`); process.exit(1); };

const root = findProject();
if (!root) fail("this project is not connected (.fifthcoconut/config.json not found). Run /fifthcoconut:onboard first.");
const config = readConfig(root);
const key = readKey(root);
if (!key) fail(".fifthcoconut/key is missing. Ask the owner for a new connection code and run /fifthcoconut:onboard.");
const test = readTest(root);
if (!test) fail(".fifthcoconut/test.json is missing or has no url. Write it first (see the setup-test skill).");

const problems = [];
if (!/^https:\/\//.test(String(test.url))) problems.push("url must start with https://");
if (!test.hosting) problems.push("hosting is missing");
if (!test.deploy_command) problems.push("deploy_command is missing");
for (const f of ["services", "open_steps", "check_paths"]) if (test[f] !== undefined && !Array.isArray(test[f])) problems.push(`${f} must be a list`);
const raw = readFileSync(join(tfcDir(root), "test.json"), "utf8");
if (SECRET_TEXT.test(raw) || raw.includes(key)) problems.push("test.json contains something that looks like a secret or key: remove it");
if (problems.length) fail(problems.join("; ") + ".");

const body = {
  url: test.url, hosting: test.hosting, deploy_command: test.deploy_command, protection: test.protection ?? null,
  data: test.data ?? null, services: test.services ?? [], open_steps: test.open_steps ?? [],
};
let res, answer;
try {
  res = await fetch(apiUrl(config, "test-environment"), {
    method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify(body),
  });
  answer = await res.json().catch(() => ({}));
} catch (e) { fail(`could not reach ${apiUrl(config, "test-environment")} (${e.message}).`); }
if (res.status === 401) fail("the key was refused (the brand was disconnected or deleted). Ask the owner for a new connection code.");
if (!res.ok) fail(answer.error ?? `the server answered ${res.status}.`);

console.log(`Registered the test environment of '${config.brand}' (${answer.url}) with The Fifth Coconut.`
  + (body.open_steps.length ? ` ${body.open_steps.length} step(s) for the brand owner are listed in the dashboard.` : ""));
