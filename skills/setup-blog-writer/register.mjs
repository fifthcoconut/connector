#!/usr/bin/env node
// Register (or update) how this project's blog is published with The Fifth Coconut, from .fifthcoconut/blog.json.
// Usage (from the project root): node register.mjs
// Sends only blog.json's description (language, blog address, where articles live, how one is published, topics,
// length checks, open steps). Never code, never secrets. The key is read from .fifthcoconut/key and never printed.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SECRET_TEXT, callApi, findProject, readBlog, readConfig, readKey, tfcDir } from "../../lib/project.mjs";

const fail = (msg) => { console.error(`Not registered: ${msg}`); process.exit(1); };

const root = findProject();
if (!root) fail("this project is not connected (.fifthcoconut/config.json not found). Run /fifthcoconut:onboard first.");
const config = readConfig(root);
const key = readKey(root);
if (!key) fail(".fifthcoconut/key is missing. Ask the owner for a new connection code and run /fifthcoconut:onboard.");
const blog = readBlog(root);
if (!blog) fail(".fifthcoconut/blog.json is missing or has no articles_path. Write it first (see the setup-blog-writer skill).");
const raw = readFileSync(join(tfcDir(root), "blog.json"), "utf8");
if (SECRET_TEXT.test(raw) || raw.includes(key)) fail("blog.json contains something that looks like a secret or key: remove it.");

let r;
try { r = await callApi(config, key, "PUT", "blog", blog); } catch (e) { fail(`could not reach The Fifth Coconut (${e.message}).`); }
if (r.status === 401) fail("the key was refused (the brand was disconnected or deleted). Ask the owner for a new connection code.");
if (r.status >= 400) fail(`${r.data.error ?? `the server answered ${r.status}`}${r.data.details ? `\n- ${r.data.details.join("\n- ")}` : ""}`);
console.log(`Registered the blog of '${config.brand}' with The Fifth Coconut (${blog.language}, articles in ${blog.articles_path}).`
  + (blog.open_steps?.length ? ` ${blog.open_steps.length} step(s) for the brand owner are listed in the dashboard.` : ""));
