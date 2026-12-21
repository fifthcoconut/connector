// The Fifth Coconut Blog page. Do not edit: updates replace this file. (tfc-blog 1.1.0)
//
//   <tfc-blog-panel api="/admin/blog/api"></tfc-blog-panel>
//
// A plain custom element without dependencies, so it works in any admin panel (HTML pages, React, Vue, Svelte, …).
// `api` is where server.mjs is mounted. The project's classes, language and words are set in brand.js; colours, fonts
// and shapes in theme.css.

export const DEFAULT_LABELS = {
  title: "Blog", findIdeas: "Find new ideas", cancelRequest: "Cancel request", openBlog: "Open blog", refresh: "Refresh", loading: "Loading…", back: "All articles",
  lastResearch: "Last research: {date}", candidates: "{n} candidates looked at", researchSources: "Sources of the last research",
  ideasRequested: "New ideas are requested. Claude looks for them in this project's next Claude Code session.",
  ideasStarted: "Claude is looking for new ideas.", working: "Claude is working on it: {what}. This page updates by itself.",
  startedAt: "Claude started {date}.", seeRun: "See the run", notStarted: "Claude could not be started. {error}", startNow: "Start now", startAgain: "Start again",
  waitingStart: "Waiting to be started: {what}.",
  waiting: "Waiting for Claude: {what}. It is done in this project's next Claude Code session, or with /fifthcoconut:blog.",
  waitingWrite: "drafts to write ({n})", waitingRevise: "drafts to change ({n})", waitingPublish: "articles to publish ({n})",
  openSteps: "Still to do", notSetUp: "The blog is not set up yet. Run /fifthcoconut:setup-blog-writer in this project's Claude Code.",
  tabNew: "New ideas", tabDrafts: "Drafts", tabReady: "Ready to publish", tabPublished: "Published", tabRejected: "Rejected",
  emptyNew: "No new ideas.", emptyDrafts: "No drafts. Accept an idea to get its draft written.", emptyReady: "Nothing is ready to publish.",
  emptyPublished: "Nothing published yet.", emptyRejected: "Nothing rejected.",
  accept: "Accept", reject: "Reject", reopen: "Back to new ideas", open: "Open", notePlaceholder: "Note (optional): why, or what to change", yourNote: "Note: {note}",
  details: "Why, demand and sources", why: "Why", score: "Score", demand: "Demand", searches: "Searches", secondOpinion: "Second opinion",
  scoreDemand: "demand", scoreWinnability: "can win", scoreValue: "business value", scoreTiming: "timing",
  phrase: "Search phrase", volume: "Searches a month", source: "Source", noData: "no data", morePhrases: "and {n} more phrases",
  stateQueued: "Waiting for Claude", stateStarted: "Claude started", stateWriting: "Being written", stateReady: "To review", stateRevising: "Being changed", stateFailed: "Draft failed",
  stateNoDraft: "No draft", stateNew: "New idea", stateRejected: "Rejected", stateApproved: "Ready to publish", statePublishRequested: "Publishing requested",
  statePublishFailed: "Publishing failed", stateLive: "Live", stateNotLive: "Added, not live yet", version: "Version {n}",
  draftWaiting: "Claude writes the draft in this project's next Claude Code session, or with /fifthcoconut:blog.", draftWriting: "Claude is writing the draft.", draftStarted: "Claude has started on the draft. It shows here when it is ready.",
  draftNotStarted: "The draft waits to be started.",
  draftFailed: "The draft could not be written: {error}", publishFailed: "Publishing did not work: {error}", requestAgain: "Request it again",
  makeChanges: "Make the changes ({n})", confirmChanges: "Send {n} comments to Claude? Only what they ask for is changed.",
  approve: "Ready to publish", unapprove: "Back to drafts", publish: "Publish", confirmPublish: "Publish this article? Claude adds it to the website and asks before it goes live.",
  askDeploy: "Ask to put it live", isLive: "It is live", confirmLive: "Is the article on the website now?",
  updateAvailable: "A newer version of this page is available ({version}). To update it, run /fifthcoconut:update-blog-writer in this project's Claude Code.",
  liveSoon: "Not on the website yet. It is looked for every few minutes and shown as live by itself.", liveUnsure: "The article was not recognised on the website. If it is live already, press “It is live”.", lookPrepared: "Look at the prepared article", cancelPublish: "Cancel publishing", openArticle: "Open article",
  rewrite: "Rewrite", confirmRewrite: "Write the whole draft again from the start? Open comments are closed.",
  confirmReject: "Reject this idea? Its draft and comments are deleted.",
  comments: "Comments", openCount: "{n} open", commentHint: "Select text in the draft, the meta description or the card text to comment on it, or write a general comment.",
  commentPlaceholder: "Your comment", comment: "Comment", generalInstead: "General comment instead", reply: "Reply", deleteComment: "Delete",
  confirmDelete: "Delete this comment?", closed: "Closed ({n})", revising: "Claude is making the changes. You can comment on the new version.",
  changed: "Changed:", general: "General", article: "Article", fromTfc: "The Fifth Coconut",
  notOnPage: "Not on the page", metaDescription: "Meta description", cardText: "Card text", address: "Address", topic: "Topic", author: "Author", missing: "Missing",
  checks: "Checks", checkTitle: "Title matches the heading", checkDescription: "Meta description", checkCard: "Card text", checkLead: "Short answer",
  checkBody: "Article body", checkImages: "Images with a caption and a plan", yes: "yes", no: "no", checkOk: "fine", checkBad: "to fix",
  image: "Image", imagePlan: "Plan:", rounds: "Changes so far", roundDone: "Done", roundFailed: "Failed", roundRunning: "Running", roundComments: "{n} comments",
  errorSignedOut: "You are signed out. Sign in to the admin panel again.", errorUnreachable: "The Fifth Coconut can't be reached right now. Try again in a moment.",
  errorKey: "This page's key is missing or no longer works. Run /fifthcoconut:setup-blog-writer in this project's Claude Code.", errorOther: "That did not work: {error}",
};

const DEFAULT_CLASSES = {
  title: "tfcb-title", heading: "tfcb-heading", itemTitle: "tfcb-item-title", button: "tfcb-btn", buttonPrimary: "tfcb-btn tfcb-btn-primary",
  buttonDanger: "tfcb-btn tfcb-btn-danger", link: "tfcb-link", card: "tfcb-card", input: "tfcb-input", textarea: "tfcb-input", badge: "tfcb-badge",
  badgeStrong: "tfcb-badge tfcb-badge-strong", tabs: "tfcb-tabs", tab: "tfcb-tab", tabActive: "tfcb-tab-active", table: "tfcb-table", note: "tfcb-note",
  message: "tfcb-message", messageError: "tfcb-message tfcb-message-error", article: "tfcb-article",
};

const config = { locale: undefined, showTitle: true, labels: { ...DEFAULT_LABELS }, classes: { ...DEFAULT_CLASSES } };
const panels = new Set();
const given = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => typeof v === "string" && v.trim()));

/** Set the project's language, words and CSS classes (see brand.js). */
export function configureBlogPanel({ locale, showTitle, labels, classes } = {}) {
  if (locale) config.locale = locale;
  if (typeof showTitle === "boolean") config.showTitle = showTitle;
  const own = given(classes);
  // a project that styles its fields styles both kinds the same, unless it says otherwise
  if (own.input && !own.textarea) own.textarea = own.input;
  Object.assign(config.classes, own);
  Object.assign(config.labels, given(labels));
  for (const p of panels) p.render();
}

const L = (key, values = {}) => (config.labels[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
const C = (name, ...more) => [config.classes[name], ...more].filter(Boolean).join(" ");
const date = (iso, time = false) => {
  if (!iso) return "";
  const o = time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" };
  try { return new Intl.DateTimeFormat(config.locale, o).format(new Date(iso)); } catch { return String(iso).slice(0, 10); }
};
const webUrl = (u) => (/^https?:\/\//i.test(u ?? "") ? u : null);

/** Build an element: h("p", { class: "x", onclick }, "text", child). Text is always text, never HTML. */
function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of children.flat(3)) if (c !== null && c !== undefined && c !== false && c !== "") el.append(c);
  return el;
}
const button = (label, onclick, kind = "button", props = {}) => h("button", { type: "button", class: C(kind), onclick, ...props }, label);
const outLink = (label, url, kind = "link") => webUrl(url) && h("a", { class: C(kind), href: url, target: "_blank", rel: "noopener noreferrer nofollow" }, label);
const pairs = (rows) => h("dl", { class: "tfcb-pairs" }, rows.filter(([, v]) => v !== null && v !== undefined && v !== "" && v !== false).map(([k, v]) => [h("dt", null, k), h("dd", null, v)]));

const TABS = [["new", "New", "new"], ["drafts", "Drafts", "accepted"], ["ready", "Ready", "approved"], ["published", "Published", "published"], ["rejected", "Rejected", "rejected"]];
const DRAFT_STATE = { queued: "stateQueued", writing: "stateWriting", ready: "stateReady", revising: "stateRevising", failed: "stateFailed" };

/** The brand's cloud task was started for it and has not answered yet. */
const runs = (x) => Boolean(x.run && !x.run.error);
/** Added, not on the website yet: The Fifth Coconut looks for it and marks it live. */
const waitsToGoLive = (i) => i.status === "published" && !i.publish_live;

function stateBadge(i) {
  const [label, strong] = i.status === "new" ? ["stateNew"] : i.status === "rejected" ? ["stateRejected"]
    : i.publish_status === "requested" ? ["statePublishRequested"] : i.publish_status === "failed" ? ["statePublishFailed", true]
      : i.status === "published" ? [i.publish_live ? "stateLive" : "stateNotLive"] : i.status === "approved" ? ["stateApproved", true]
        : i.draft_status === "queued" && runs(i) ? ["stateStarted"] : [DRAFT_STATE[i.draft_status] ?? "stateNoDraft", i.draft_status === "ready" || i.draft_status === "failed"];
  return h("span", { class: C(strong ? "badgeStrong" : "badge") }, L(label));
}

function ideaDetails(i) {
  const s = i.scores ?? {};
  const parts = [["demand", "scoreDemand"], ["winnability", "scoreWinnability"], ["value", "scoreValue"], ["timing", "scoreTiming"]]
    .map(([k, l]) => `${L(l)} ${s[k] ?? "?"}/5`).join(" · ");
  return h("details", null, h("summary", null, L("details")), h("div", { class: "tfcb-stack" },
    pairs([[L("why"), i.reason], [L("score"), `${i.score}/100 · ${parts}`], [L("demand"), i.demand],
      [L("searches"), (i.search_phrases ?? []).join(" · ")], [L("secondOpinion"), i.reviewer_note]]),
    i.keywords?.rows?.length ? h("div", { class: "tfcb-scroll" }, h("table", { class: C("table") },
      h("thead", null, h("tr", null, h("th", null, L("phrase")), h("th", null, L("volume")), h("th", null, L("source")))),
      h("tbody", null, i.keywords.rows.map((k) => h("tr", null, h("td", null, k.phrase), h("td", null, k.volume === null ? L("noData") : new Intl.NumberFormat(config.locale).format(k.volume)), h("td", null, k.source))),
        i.keywords.more ? h("tr", null, h("td", { colspan: 3 }, L("morePhrases", { n: i.keywords.more }))) : null))) : null,
    i.sources?.length ? h("ul", { class: "tfcb-list" }, i.sources.map((x) => h("li", null, outLink(x.label, x.url) || x.label))) : null));
}

// ---------------------------------------------------------------- commenting on selected text

const BLOCK = "p,li,h1,h2,h3,h4,td,th,figcaption,blockquote,div,section,article";
const tidy = (s) => s.replace(/\s+/g, " ").trim();

/** The text of a box as the reader sees it (spaces collapsed), mapped back to its text nodes. */
function textMap(box) {
  const nodes = [], map = [];
  let text = "", space = true, block = null;
  const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest("[data-nocomment]") ? 2 : 1) });
  for (let n; (n = w.nextNode());) {
    const b = n.parentElement.closest(BLOCK);
    if (block && b !== block && !space) { text += " "; map.push(null); space = true; }
    block = b;
    nodes.push(n);
    for (let i = 0; i < n.nodeValue.length; i++) {
      const ch = n.nodeValue[i];
      if (/\s/.test(ch)) { if (space) continue; text += " "; space = true; } else { text += ch; space = false; }
      map.push([n, i]);
    }
  }
  return { text, map, nodes };
}

/** Mark a commented passage; clicking it shows its comment. */
function highlight(box, thread, onclick) {
  const { text, map, nodes } = textMap(box);
  const quote = thread.quote, prefix = tidy(thread.quote_prefix ?? "");
  let at = -1;
  for (let i = text.indexOf(quote); i >= 0; i = text.indexOf(quote, i + 1)) {
    if (at < 0) at = i;
    if (!prefix || tidy(text.slice(0, i)).endsWith(prefix)) { at = i; break; }
  }
  if (at < 0) return;
  let a = at, b = at + quote.length - 1;
  while (a <= b && !map[a]) a++;
  while (b >= a && !map[b]) b--;
  if (a > b) return;
  const [first, from] = map[a], [last, to] = map[b];
  let on = false;
  const parts = [];
  for (const n of nodes) {
    if (n === first) on = true;
    if (on) {
      const x = n === first ? from : 0, y = n === last ? to + 1 : n.nodeValue.length;
      if (y > x && n.nodeValue.slice(x, y).trim()) parts.push([n, x, y]);
    }
    if (n === last) break;
  }
  for (const [n, x, y] of parts) {
    const r = document.createRange();
    r.setStart(n, x); r.setEnd(n, y);
    r.surroundContents(h("mark", { class: "tfcb-hl", onclick }));
  }
}

/** What is selected inside this page's draft, meta description or card text; null when nothing usable is. */
function selectedQuote(root) {
  const sel = getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const range = sel.getRangeAt(0);
  const node = range.commonAncestorContainer;
  const el = node.nodeType === 1 ? node : node.parentElement;
  const box = el?.closest("[data-about]");
  if (!box || !root.contains(box) || el.closest("[data-nocomment]")) return null;
  const { text, map } = textMap(box);
  let a = -1, b = -1;
  map.forEach((m, i) => { if (m && range.comparePoint(m[0], m[1]) === 0 && range.comparePoint(m[0], m[1] + 1) === 0) { if (a < 0) a = i; b = i; } });
  if (a < 0) return null;
  const quote = tidy(text.slice(a, b + 1));
  if (!quote || quote.length > 2000) return null;
  let section = "";
  if (box.dataset.about === "text") for (const t of box.querySelectorAll("h2,h3,h4"))
    if (t.contains(range.startContainer) || (t.compareDocumentPosition(range.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING)) section = tidy(t.textContent);
  return { about: box.dataset.about, quote, quote_prefix: tidy(text.slice(0, a)).slice(-40), quote_suffix: tidy(text.slice(b + 1)).slice(0, 40), section,
    rect: range.getBoundingClientRect() };
}

// ---------------------------------------------------------------- the page

const PARAM = "blog_article"; // the open article, in the page's address, so a reload stays on it

// Servers that render pages import this file too; there is no HTMLElement there.
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

class BlogPanel extends Base {
  connectedCallback() {
    if (panels.has(this)) return;
    panels.add(this);
    this.state ??= null; this.article ??= null; this.message = null; this.tab ??= null;
    this.openId = new URL(location.href).searchParams.get(PARAM);
    this.onVisible = () => { if (document.visibilityState === "visible" && !this.busy && !this.typing()) this.load(true); };
    this.onSelect = (e) => { if (!this.pop?.contains(e.target)) setTimeout(() => this.offerComment(), 0); };
    document.addEventListener("visibilitychange", this.onVisible);
    this.timer = setInterval(() => { if (this.waits()) this.onVisible(); }, 20_000);
    document.addEventListener("mouseup", this.onSelect);
    document.addEventListener("touchend", this.onSelect);
    this.render();
    this.load();
  }

  disconnectedCallback() {
    panels.delete(this);
    clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.onVisible);
    document.removeEventListener("mouseup", this.onSelect);
    document.removeEventListener("touchend", this.onSelect);
  }

  /** Something is typed that a redraw would lose. */
  typing() { return [...this.querySelectorAll("textarea, input")].some((f) => f.value.trim()); }

  /** Claude is working on something shown here: look for news. */
  waits() { return Boolean(this.state && ((this.state.ideas_requested_at && this.state.ideas_run && !this.state.ideas_run.error) || this.state.ideas.some((i) => runs(i) || waitsToGoLive(i)))); }

  async call(path, body) {
    let res, data;
    try {
      res = await fetch((this.getAttribute("api") ?? "").replace(/\/+$/, "") + path, body === undefined
        ? { headers: { Accept: "application/json" }, credentials: "same-origin" }
        : { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json", "X-TFC-Blog": "1" }, body: JSON.stringify(body) });
      data = await res.json();
    } catch {
      // a sign-in page instead of an answer, or no answer at all
      throw new Error(res && (res.redirected || res.status === 401 || res.status === 403) ? L("errorSignedOut") : L("errorUnreachable"));
    }
    if (res.ok) return data;
    throw new Error(data.code === "signed_out" || (res.status === 401 && !data.code) ? L("errorSignedOut") : data.code === "unreachable" ? L("errorUnreachable")
      : data.code === "key_refused" || data.code === "no_key" ? L("errorKey") : L("errorOther", { error: data.error ?? res.status }));
  }

  /** `quiet`: a refresh in the background; it says nothing when it fails. */
  async load(quiet = false) {
    const id = this.openId;
    try {
      const [state, article] = await Promise.all([this.call(""), id ? this.call(`/ideas/${encodeURIComponent(id)}`).catch((e) => { if (quiet) throw e; return { gone: e.message }; }) : null]);
      if (quiet && this.typing()) return;
      if (id !== this.openId) return; // another article was opened meanwhile
      if (quiet && JSON.stringify([state, article]) === JSON.stringify([this.state, this.article])) return; // no news: leave the page alone
      if (quiet && !getSelection().isCollapsed) return; // something is being selected to comment on
      if (!quiet) this.message = null;
      this.state = state;
      if (article?.gone) { this.article = null; this.setOpen(null); this.message = { text: article.gone }; } else this.article = article;
    } catch (e) {
      if (quiet) return;
      this.message = { text: e.message };
    }
    this.render();
  }

  /** Do something, then show how things are afterwards. On an error nothing typed is lost. */
  async act(path, body, confirmText) {
    if (this.busy || (confirmText && !confirm(confirmText))) return false;
    this.busy = true;
    this.classList.add("tfcb-busy");
    try {
      const data = await this.call(path, body);
      if (path === "/research") this.state = data;
      else {
        if (this.openId) this.article = data;
        this.state = await this.call("").catch(() => this.state);
      }
      this.message = null;
      this.render();
      return true;
    } catch (e) {
      this.message = { text: e.message };
      this.showMessage();
      return false;
    } finally {
      this.busy = false;
      this.classList.remove("tfcb-busy");
    }
  }

  setOpen(id) {
    this.openId = id;
    const url = new URL(location.href);
    if (id) url.searchParams.set(PARAM, id); else url.searchParams.delete(PARAM);
    try { history.replaceState(history.state, "", url); } catch { /* the address stays as it was */ }
  }

  async open(id) {
    this.setOpen(id);
    this.article = null; this.message = null;
    this.render();
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: "start" });
    await this.load();
    this.querySelector("[data-focus]")?.focus({ preventScroll: true });
  }

  showMessage(scroll = true) {
    const box = this.querySelector("[data-message]");
    if (!box) return;
    box.hidden = !this.message;
    box.replaceChildren(this.message ? h("div", { class: C("messageError"), role: "alert" }, this.message.text) : "");
    if (scroll && this.message) box.scrollIntoView({ block: "nearest" });
  }

  render() {
    if (!this.isConnected) return;
    this.pop?.remove();
    const body = this.openId ? this.articleView() : this.listView();
    this.replaceChildren(h("div", { class: "tfcb-stack" }, body[0], h("div", { "data-message": true }), body.slice(1)));
    this.showMessage(false);
    if (this.openId && this.article) this.markQuotes();
  }

  // -------------------------------------------------------------- all articles

  listView() {
    const s = this.state;
    const head = (...actions) => h("div", { class: "tfcb-between" }, config.showTitle ? h("h1", { class: C("title"), tabindex: -1, "data-focus": true }, L("title")) : h("span"), h("div", { class: "tfcb-row" }, actions));
    if (!s) return [head(this.message ? button(L("refresh"), () => this.load()) : null), this.message ? null : h("p", { class: C("note") }, L("loading"))];
    if (!s.set_up) return [head(), h("div", { class: C("message") }, L("notSetUp"))];

    const n = (f) => s.ideas.filter(f).length;
    const waiting = [
      ["waitingWrite", (i) => i.status === "accepted" && (i.draft_status === "queued" || i.draft_status === "writing")],
      ["waitingRevise", (i) => i.draft_status === "revising"], ["waitingPublish", (i) => i.publish_status === "requested"],
    ];
    const what = (more) => waiting.map(([k, f]) => [k, n((i) => f(i) && more(i))]).filter(([, c]) => c).map(([k, c]) => L(k, { n: c })).join(", ");
    const now = what(runs), later = what((i) => !runs(i));
    const count = (st) => n((i) => i.status === st);
    const tab = this.tab ?? (!count("new") && count("accepted") ? "drafts" : "new");
    const [, name, status] = TABS.find(([k]) => k === tab);
    const shown = s.ideas.filter((i) => i.status === status);
    const run = s.last_run;
    return [
      head(outLink(L("openBlog"), s.blog_url, "button"), s.ideas_requested_at
        ? button(L("cancelRequest"), () => this.act("/research", { on: false })) : button(L("findIdeas"), () => this.act("/research", { on: true }), "buttonPrimary")),
      s.update_available ? h("div", { class: C("message") }, L("updateAvailable", { version: s.update_available })) : null,
      s.ideas_requested_at ? h("div", { class: C(s.ideas_run?.error ? "messageError" : "message") }, s.ideas_run ? (s.ideas_run.error ? null : L("ideasStarted")) : L("ideasRequested"),
        this.runLine(s.ideas_run, s.can_start_ideas, () => this.act("/research", { start: true }))) : null,
      now ? h("div", { class: C("message") }, L("working", { what: now })) : null,
      later ? h("div", { class: C("message") }, L(s.task ? "waitingStart" : "waiting", { what: later })) : null,
      s.open_steps.length ? h("div", { class: C("message") }, h("b", null, L("openSteps")), h("ul", null, s.open_steps.map((x) => h("li", null, x)))) : null,
      h("div", { class: C("tabs"), role: "group", "aria-label": L("title") }, TABS.map(([k, l, st]) => h("button", {
        type: "button", class: C("tab", k === tab && config.classes.tabActive), "aria-pressed": k === tab ? "true" : "false",
        onclick: () => { this.tab = k; this.message = null; this.render(); this.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); },
      }, L(`tab${l}`), count(st) ? ` (${count(st)})` : ""))),
      shown.length ? shown.map((i) => this.ideaCard(i)) : h("p", { class: C("note") }, L(`empty${name}`)),
      run && tab === "new" ? h("details", null, h("summary", null, L("lastResearch", { date: date(run.created_at) }), run.candidate_count ? ` · ${L("candidates", { n: run.candidate_count })}` : ""),
        h("div", { class: "tfcb-stack" }, run.summary ? h("p", { class: C("note") }, run.summary) : null,
          run.sources.length ? h("ul", { class: "tfcb-list" }, run.sources.map((x) => h("li", null, `${x.ok ? "✓" : "✗"} ${x.name}${x.note ? ` · ${x.note}` : ""}`))) : null)) : null,
    ];
  }

  /** When the brand's cloud task was started for something, or why it was not, with a button to start it. */
  runLine(run, canStart, start) {
    if (!run && !canStart) return null;
    return h("div", { class: "tfcb-row" }, run ? h("span", { class: run.error ? null : C("note") }, run.error ? L("notStarted", { error: run.error_text }) : L("startedAt", { date: date(run.started_at, true) })) : null,
      run && !run.error ? outLink(L("seeRun"), run.url) : null, canStart ? button(L(run ? "startAgain" : "startNow"), start) : null);
  }

  ideaCard(i) {
    const path = `/ideas/${encodeURIComponent(i.id)}/decide`;
    const note = i.can.accept && i.status === "new" ? h("input", { class: C("input", "tfcb-grow"), type: "text", maxlength: 1000, placeholder: L("notePlaceholder"), "aria-label": L("notePlaceholder") }) : null;
    const decide = (status) => this.act(path, { status, note: note?.value ?? "" });
    const meta = [i.author, i.audience, i.timing].filter(Boolean).join(" · ");
    return h("section", { class: C("card") }, h("div", { class: "tfcb-stack" },
      h("div", { class: "tfcb-tight" },
        h("div", { class: "tfcb-between" }, h("h2", { class: C("itemTitle") }, i.title), i.status === "new" ? h("span", { class: C("badge") }, `${i.score}/100`) : stateBadge(i)),
        i.angle ? h("p", null, i.angle) : null, meta ? h("p", { class: C("note") }, meta) : null,
        i.status === "rejected" && i.decision_note ? h("p", { class: C("note") }, L("yourNote", { note: i.decision_note })) : null,
        i.published_url && i.publish_live ? h("p", null, outLink(i.published_url, i.published_url)) : null),
      i.draft_status === "failed" ? h("div", { class: C("messageError") }, L("draftFailed", { error: i.draft_error })) : null,
      i.publish_status === "failed" ? h("div", { class: C("messageError") }, L("publishFailed", { error: i.publish_error })) : null,
      this.runLine(i.run, i.can.start, () => this.act(`/ideas/${encodeURIComponent(i.id)}/start`, {})),
      i.status === "new" ? ideaDetails(i) : null,
      h("div", { class: "tfcb-row" }, i.status === "new"
        ? [note, button(L("accept"), () => decide("accepted"), "buttonPrimary"), button(L("reject"), () => decide("rejected"))]
        : [i.status !== "rejected" ? button(L("open"), () => this.open(i.id), "buttonPrimary") : null, i.can.reopen ? button(L("reopen"), () => decide("new")) : null])));
  }

  // -------------------------------------------------------------- one article

  articleView() {
    const back = button(`← ${L("back")}`, () => this.open(null), "link");
    const a = this.article;
    if (!a) return [h("div", { class: "tfcb-row" }, back), this.message ? button(L("refresh"), () => this.load()) : h("p", { class: C("note") }, L("loading"))];
    const { idea: i, draft: d, threads, revisions } = a;
    const base = `/ideas/${encodeURIComponent(i.id)}`;
    const open = threads.filter((t) => t.open), closed = threads.filter((t) => !t.open);
    const act = (what, body, text) => () => this.act(`${base}/${what}`, body, text);
    const actions = [
      i.can.revise ? button(L("makeChanges", { n: open.length }), act("revise", {}, L("confirmChanges", { n: open.length })), "buttonPrimary") : null,
      i.can.approve ? button(L("approve"), act("approve", { on: true }), "buttonPrimary") : null,
      i.can.publish ? (i.status === "published" ? button(L("askDeploy"), act("publish", { on: true })) : button(L("publish"), act("publish", { on: true }, L("confirmPublish")), "buttonPrimary")) : null,
      i.can.live ? button(L("isLive"), act("live", {}, L("confirmLive")), "buttonPrimary") : null,
      i.can.cancel_publish ? button(L("cancelPublish"), act("publish", { on: false })) : null,
      i.can.unapprove ? button(L("unapprove"), act("approve", { on: false })) : null,
      i.publish_live ? outLink(L("openArticle"), i.published_url, "button") : null,
      i.can.accept ? button(L("accept"), act("decide", { status: "accepted" }), "buttonPrimary") : null,
    ];
    return [
      h("div", { class: "tfcb-tight" }, h("div", null, back),
        h("div", { class: "tfcb-between" }, h("h1", { class: C("title", "tfcb-grow"), tabindex: -1, "data-focus": true }, i.title), h("div", { class: "tfcb-row" }, actions)),
        h("div", { class: "tfcb-row" }, stateBadge(i), i.draft_version ? h("span", { class: C("note") }, `${L("version", { n: i.draft_version })} · ${date(i.draft_updated_at, true)}`) : null)),
      i.publish_status === "failed" ? h("div", { class: C("messageError") }, L("publishFailed", { error: i.publish_error })) : null,
      this.runLine(i.run, i.can.start, act("start", {})),
      i.publish_note ? h("p", { class: C("note") }, i.publish_note) : null,
      waitsToGoLive(i) ? h("p", { class: C("note") }, L(i.can.live ? "liveUnsure" : "liveSoon")) : null,
      i.publish_review_url && !i.publish_live ? h("p", null, outLink(L("lookPrepared"), i.publish_review_url)) : null,
      i.status === "new" || i.status === "rejected" ? h("section", { class: C("card") }, i.angle ? h("p", null, i.angle) : null, ideaDetails(i)) : null,
      !d ? (i.status === "accepted" ? h("section", { class: C("card") }, h("div", { class: "tfcb-stack" },
        h("p", null, i.draft_status === "failed" ? L("draftFailed", { error: i.draft_error }) : i.draft_status === "writing" ? L("draftWriting")
          : runs(i) ? L("draftStarted") : this.state?.task ? L("draftNotStarted") : L("draftWaiting")),
        i.can.rewrite ? h("div", null, button(L("requestAgain"), act("draft", {}), "buttonPrimary")) : null)) : null)
        : h("div", { class: "tfcb-review" }, this.draftBox(d),
          h("div", { class: "tfcb-stack" }, this.commentsCard(i, open, closed, base), this.fieldsCard(i, d), this.checksCard(d), this.roundsCard(revisions),
            i.can.rewrite || i.can.reject ? h("div", { class: "tfcb-row" }, i.can.rewrite ? button(L("rewrite"), act("draft", {}, L("confirmRewrite"))) : null,
              i.can.reject ? button(L("reject"), act("decide", { status: "rejected" }, L("confirmReject")), "buttonDanger") : null) : null)),
    ];
  }

  draftBox(d) {
    const box = h("article", { class: "tfcb-draft", "data-about": "text" });
    // The one place HTML is inserted: The Fifth Coconut renders the draft with every piece of text escaped, and only
    // http(s) links. Anything else is removed here once more.
    const t = document.createElement("template");
    t.innerHTML = d.html;
    for (const el of t.content.querySelectorAll("*")) {
      if (/^(script|style|iframe|object|embed|link|meta|base|form)$/i.test(el.localName)) { el.remove(); continue; }
      for (const at of [...el.attributes]) if (/^(on|style$|srcdoc$)/i.test(at.name) || (/^(href|src)$/i.test(at.name) && !webUrl(at.value))) el.removeAttribute(at.name);
    }
    for (const el of t.content.querySelectorAll(".img-label")) el.textContent = L("image");
    for (const el of t.content.querySelectorAll(".img-note > b")) el.textContent = L("imagePlan");
    box.append(t.content);
    return h("section", { class: C("card") }, h("div", { class: C("article") }, box));
  }

  commentsCard(i, open, closed, base) {
    let about = { about: "general" };
    const quote = h("blockquote", { class: "tfcb-quote", hidden: true });
    const hint = h("p", { class: C("note") }, L("commentHint"));
    const text = h("textarea", { class: C("textarea"), rows: 3, maxlength: 4000, placeholder: L("commentPlaceholder"), "aria-label": L("commentPlaceholder") });
    const general = button(L("generalInstead"), () => this.pick(null), "link", { hidden: true });
    this.pick = !i.can.comment ? null : (q) => {
      about = q ?? { about: "general" };
      quote.textContent = q ? `“${q.quote}”` : "";
      quote.hidden = general.hidden = !q;
      hint.hidden = Boolean(q);
      if (q) { text.scrollIntoView({ block: "nearest" }); text.focus({ preventScroll: true }); }
    };
    const send = () => {
      if (!text.value.trim()) return text.focus();
      const { rect, ...where } = about;
      return this.act(`${base}/comments`, { ...where, body: text.value });
    };
    return h("section", { class: C("card") }, h("div", { class: "tfcb-stack" },
      h("div", { class: "tfcb-between" }, h("h2", { class: C("heading") }, L("comments")), open.length ? h("span", { class: C("badge") }, L("openCount", { n: open.length })) : null),
      i.can.comment ? h("div", { class: "tfcb-tight" }, quote, hint, text, h("div", { class: "tfcb-row" }, button(L("comment"), send), general))
        : i.draft_status === "revising" ? h("p", { class: C("note") }, L("revising")) : null,
      open.length ? h("ul", { class: "tfcb-list" }, open.map((t) => this.thread(t, i, base))) : null,
      closed.length ? h("details", null, h("summary", null, L("closed", { n: closed.length })), h("ul", { class: "tfcb-list" }, closed.map((t) => this.thread(t, i, base)))) : null));
  }

  thread(t, i, base) {
    const who = (x) => [x.by_brand ? null : L("fromTfc"), date(x.created_at, true)].filter(Boolean).join(" · ");
    const reply = h("textarea", { class: C("textarea"), rows: 2, maxlength: 4000, "aria-label": L("reply") });
    return h("li", { class: "tfcb-thread tfcb-tight", "data-thread": t.id },
      h("p", { class: C("note") }, `${t.target === "meta" ? L("metaDescription") : t.target === "card" ? L("cardText") : t.target === "general" ? L("general") : t.section || L("article")} · ${who(t)}`),
      t.quote ? h("blockquote", { class: "tfcb-quote" }, `“${t.quote}”`) : null, h("p", null, t.body),
      t.replies.map((r) => h("div", { class: "tfcb-reply" }, r.body, " ", h("span", { class: C("note") }, who(r)))),
      t.change ? h("p", null, h("b", null, L("changed")), " ", t.change) : null,
      t.open && i.can.comment ? h("details", null, h("summary", null, L("reply")), h("div", { class: "tfcb-tight" }, reply,
        h("div", null, button(L("reply"), () => (reply.value.trim() ? this.act(`${base}/comments`, { parent_id: t.id, body: reply.value }) : reply.focus()))))) : null,
      t.can_delete ? h("div", null, button(L("deleteComment"), () => this.act(`${base}/comments/${encodeURIComponent(t.id)}/delete`, {}, L("confirmDelete")), "link")) : null);
  }

  fieldsCard(i, d) {
    const field = (label, value, about) => h("div", { class: "tfcb-tight" }, h("b", null, label), h("div", { "data-about": about }, value ?? L("missing")));
    return h("section", { class: C("card") }, h("div", { class: "tfcb-stack" }, h("h2", { class: C("heading") }, L("notOnPage")),
      field(L("metaDescription"), d.description, "meta"), d.card ? field(L("cardText"), d.card, "card") : null,
      pairs([[L("address"), `/${d.slug}`], [L("topic"), d.topic], [L("author"), d.author], [L("searches"), d.searches.join(" · ")]])));
  }

  checksCard(d) {
    if (!d.checks.length) return null;
    const name = (k) => `check${k[0].toUpperCase()}${k.slice(1)}`;
    const value = (v) => (v === "yes" ? L("yes") : v === "no" ? L("no") : String(v).replace(" of ", "/"));
    return h("section", { class: C("card") }, h("div", { class: "tfcb-stack" }, h("h2", { class: C("heading") }, L("checks")),
      h("ul", { class: "tfcb-list" }, d.checks.map((c) => h("li", { class: "tfcb-between" },
        h("span", null, config.labels[name(c.key)] ?? c.label, c.range ? ` (${c.range[0]}–${c.range[1]})` : ""),
        h("span", { class: C(c.ok ? "badge" : "badgeStrong"), title: L(c.ok ? "checkOk" : "checkBad") }, `${c.ok ? "✓" : "✗"} ${value(c.value)}`))))));
  }

  roundsCard(revisions) {
    if (!revisions.length) return null;
    const label = { done: "roundDone", failed: "roundFailed", requested: "roundRunning" };
    return h("section", { class: C("card") }, h("div", { class: "tfcb-stack" }, h("h2", { class: C("heading") }, L("rounds")),
      h("ul", { class: "tfcb-list" }, revisions.map((r) => h("li", null, h("b", null, L(label[r.status])), ` · ${date(r.at, true)} · ${L("roundComments", { n: r.comments })}`,
        r.summary ? h("div", null, r.summary) : null, r.error ? h("div", null, r.error) : null)))));
  }

  markQuotes() {
    for (const t of this.article.threads) {
      if (!t.open || !t.quote) continue;
      const box = this.querySelector(`[data-about="${t.target}"]`);
      if (!box) continue;
      try {
        highlight(box, t, () => {
          const el = [...this.querySelectorAll("[data-thread]")].find((x) => x.dataset.thread === t.id);
          el?.scrollIntoView({ block: "center" });
          el?.classList.add("tfcb-pulse");
          setTimeout(() => el?.classList.remove("tfcb-pulse"), 1400);
        });
      } catch { /* the passage changed: the comment still shows its quote */ }
    }
  }

  offerComment() {
    this.pop?.remove();
    this.pop = null;
    if (!this.pick) return;
    const q = selectedQuote(this);
    if (!q) return;
    const own = this.getBoundingClientRect();
    const pop = button(L("comment"), () => { pop.remove(); this.pop = null; getSelection().removeAllRanges(); this.pick(q); }, "buttonPrimary");
    pop.classList.add("tfcb-pop");
    pop.style.top = `${q.rect.bottom - own.top + 6}px`;
    pop.style.left = `${Math.max(0, Math.min(q.rect.left - own.left, own.width - 140))}px`;
    this.append(pop);
    this.pop = pop;
  }
}

if (typeof customElements !== "undefined" && !customElements.get("tfc-blog-panel")) customElements.define("tfc-blog-panel", BlogPanel);
