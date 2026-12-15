// Free listing reads: one retry after a dropped connection or an upstream 500, YouTube's intermittent
// missing feed included, and nothing else is read twice. Without live services or a database.
import assert from "node:assert/strict";
import { syncBuiltinESMExports } from "node:module";
import { after, mock, test } from "node:test";
import timersPromises from "node:timers/promises";
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from "undici";
import { config } from "@aihot/backend/config";
import { fetchListing } from "@aihot/backend/sources/listing-fetch";
import { fetchRss } from "@aihot/backend/sources/rss";
import { admitListing } from "@aihot/backend/sources/filters";
import { unsupportedConfig } from "@aihot/backend/sources/config-keys";
import { readFileSync } from "node:fs";
import { fetchWebList } from "@aihot/backend/sources/web-list";
import { fetchJsonList } from "@aihot/backend/sources/json-list";
import type { SourceRow } from "@aihot/backend/sources/types";

const previousDispatcher = getGlobalDispatcher();
const previousPrivate = config.allowPrivateNetworkFetch;
const previousProxy = config.egressProxyUrl;
const mockAgent = new MockAgent();
mockAgent.disableNetConnect();
setGlobalDispatcher(mockAgent);
config.allowPrivateNetworkFetch = true;
config.egressProxyUrl = null;
// Record the requested pauses without waiting for provider cooldowns in the test suite.
const waits: number[] = [];
mock.method(timersPromises, "setTimeout", async (delay: number) => { waits.push(delay); });
syncBuiltinESMExports();
after(async () => {
  mock.restoreAll();
  syncBuiltinESMExports();
  config.allowPrivateNetworkFetch = previousPrivate;
  config.egressProxyUrl = previousProxy;
  setGlobalDispatcher(previousDispatcher);
  await mockAgent.close();
});

const origin = "https://publisher.invalid";
const channelPath = "/feeds/videos.xml?channel_id=UCV03SRZXJEz-hchIAogeJOg";
const youtube = "https://www.youtube.com";
const xml = '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>A new video</title><link href="https://www.youtube.com/watch?v=video"/><published>2026-10-02T19:44:06Z</published></entry></feed>';
const source = (kind: string, config: Record<string, unknown>, cursor: SourceRow["cursor"] = null) =>
  ({ id: "listing-retry", kind, config, cursor, participation_mode: "editorial" }) as SourceRow;
const dropped = (message = "Client network socket disconnected before secure TLS connection was established") =>
  Object.assign(new Error(message), { code: "ECONNRESET" });

test("RSS, HTML and JSON listings recover from a dropped connection, a second drop fails", async () => {
  for (const [kind, path, body] of [
    ["rss", "/rss.xml", xml],
    ["web_list", "/blog", '<a href="/blog/post"><h3>A new post</h3><p>October 02, 2026</p></a>'],
    ["json_list", "/items", JSON.stringify([{ title: "A new post", url: origin + "/post" }])],
  ] as const) {
    mockAgent.get(origin).intercept({ path }).replyWithError(dropped());
    mockAgent.get(origin).intercept({ path }).reply(200, body);
    const items = kind === "rss" ? (await fetchRss(source(kind, { feedUrl: origin + path }))).candidates
      : kind === "web_list" ? await fetchWebList(source(kind, { url: origin + path, parseMode: "html", itemSelector: "a:has(h3)", titleSelector: "h3", publishedAtSelector: "p", publishedAtUtcOffset: "+00:00" }))
      : await fetchJsonList(source(kind, { url: origin + path, titlePaths: ["title"], urlTemplate: "{raw:url}" }));
    assert.equal(items.length, 1, kind);
    assert.match(items[0]!.title, /^A new /);
  }
  const failure = dropped("Socket closed");
  mockAgent.get(origin).intercept({ path: "/twice" }).replyWithError(failure).times(2);
  mockAgent.get(origin).intercept({ path: "/twice" }).reply(200, "Must not be read");
  await assert.rejects(fetchListing(origin + "/twice"), (error: Error) => (error.cause as NodeJS.ErrnoException)?.code === failure.code);
  assert.equal(mockAgent.pendingInterceptors().filter(i => i.path === "/twice").length, 1);
});

test("YouTube's intermittent 404 is retried with the same validators and accepts a valid 304", async () => {
  const s = source("rss", { feedUrl: youtube + channelPath });
  mockAgent.get(youtube).intercept({ path: channelPath }).reply(200, xml, { headers: { etag: '"saved"' } });
  const first = await fetchRss(s);
  assert.equal(first.candidates.length, 1);
  s.cursor = { rss: first.validator };
  for (const status of [404, 304]) {
    mockAgent.get(youtube).intercept({ path: channelPath, headers: { "if-none-match": '"saved"' } }).reply(status, "");
  }
  const second = await fetchRss(s);
  assert.equal(second.notModified, true);
  assert.deepEqual(second.candidates, []);
  assert.equal(second.validator.etag, '"saved"');
});

test("agricultural journal feeds keep relevant titles and use only explicit online dates", async () => {
  assert.deepEqual(unsupportedConfig("rss", { ingestNoiseFilter: { titleWords: "rice" } }), ["ingestNoiseFilter.titleWords"]);
  const seed: SourceRow[] = JSON.parse(readFileSync(new URL("../industry/sources.json", import.meta.url), "utf8")).sources;
  const host = "https://rss.sciencedirect.com";
  const dates = ["Available online 10 December 2026", "January 2027", "15 January 2027"];
  mockAgent.get(host).intercept({path: "/publication/science/25903462"}).reply(200,
    "<rss><channel>" + dates.map((d,i) => `<item><title>Crop ${i}</title><link>https://example.org/${i}</link><description><![CDATA[<p>Publication date: ${d}</p>]]></description></item>`).join("") + "</channel></rss>");
  const feed = seed.find(s => s.id === "rss-sd-plantcom")!;
  const { candidates } = await fetchRss(feed);
  assert.deepEqual(candidates.map(c => c.publicationTime), ["2026-12-10", null, null]);
  for (const [id,title] of [["rss-nature-sustain", "Crop disease management"], ["rss-nature-commsbio", "Fall armyworm genomics"], ["rss-nature-machintell", "Biomolecular calculation"]]) {
    const broad = seed.find(s => s.id === id)!;
    assert.deepEqual(unsupportedConfig("rss", broad.config), []);
    const listed = admitListing([title, "Price of electronic components"].map(title => ({ ...candidates[0]!, title })), broad);
    assert.deepEqual(listed.map(c => c.title), [title]);
    assert.equal(broad.config.feedUrl.startsWith("https://www.nature.com/"), true);
  }
});

test("a backlog cannot overlap arXiv query and RSS reads; other publishers still run", async () => {
  const api = "https://export.arxiv.org", rss = "https://rss.arxiv.org";
  const order: string[] = [];
  const before = waits.length;
  mockAgent.get(api).intercept({ path: "/api/query" }).reply(503, "busy");
  const query = Promise.withResolvers<string>();
  mockAgent.get(api).intercept({ path: "/api/query" }).reply(200, () => query.promise);
  mockAgent.get(rss).intercept({ path: "/rss/q-bio" }).reply(200, () => { order.push("rss"); return "feed"; });
  mockAgent.get(origin).intercept({ path: "/independent" }).reply(200, "ok");
  await Promise.all([
    fetchListing(api + "/api/query").then(() => order.push("query")),
    fetchListing(rss + "/rss/q-bio"),
    fetchListing(origin + "/independent").then(() => { order.push("independent"); query.resolve("query"); }),
  ]);
  assert.deepEqual(order, ["independent", "query", "rss"]);
  assert.equal(waits[before], 3000, "an arXiv retry also waits three seconds");
  assert.ok(waits[before + 1]! > 0, "the queued feed waits for the previous request's cooldown");
});

test("a provider's Retry-After defers the next listing instead of retrying a busy service immediately", async () => {
  const until = new Date(Date.now() + 90_000).toUTCString();
  for (const [path, status, value, expected] of [
    ["/busy", 503, "300", 300],
    ["/throttled", 429, until, 90],
    ["/bogus", 429, "-20", 0],
    ["/overflow", 429, "999999999999999999", 86400],
    ["/denied", 403, "300", 0],
  ] as const) {
    let hits = 0;
    mockAgent.get(origin).intercept({ path }).reply(status, () => { hits++; return ""; }, { headers: { "retry-after": value } }).persist();
    await assert.rejects(fetchRss(source("rss", { feedUrl: origin + path })), (e: Error & { retryAfterSeconds?: number }) => {
      assert.equal(e.message, "HTTP " + status);
      assert.ok(Math.abs((e.retryAfterSeconds ?? 0) - expected) <= 1, path);
      return true;
    });
    assert.equal(hits, 1);
  }
});

test("upstream 500 is retried once, but ordinary missing URLs and access/rate refusals are read once", async () => {
  mockAgent.get(origin).intercept({ path: "/temporary" }).reply(500, "Temporary error");
  mockAgent.get(origin).intercept({ path: "/temporary" }).reply(200, "Recovered");
  assert.equal((await fetchListing(origin + "/temporary")).text(), "Recovered");
  for (const [host, path, status] of [
    [origin, "/missing", 404], [origin, "/auth", 401], [origin, "/verify", 403], [origin, "/rate", 429],
    ["https://www.youtube.com.evil.invalid", channelPath, 404], [youtube, "/watch?v=missing", 404],
  ] as const) {
    let hits = 0;
    mockAgent.get(host).intercept({ path }).reply(status, () => { hits++; return "Refused"; }).persist();
    assert.equal((await fetchListing(host + path)).status, status);
    assert.equal(hits, 1, host + path);
  }
});
