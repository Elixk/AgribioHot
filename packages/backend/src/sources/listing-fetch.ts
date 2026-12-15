// Free listing reads: one retry for transient transport/upstream failures within the original deadline.
import { setTimeout } from "node:timers/promises";
import { guardedFetch, retryAfterSeconds, type GuardedFetchOptions, type GuardedResponse } from "../lib/http-fetch.ts";

/** Public Crossref searches share one connection; arXiv's RSS and query API share a single allowance. */
export function listingService(url: string): "crossref" | "arxiv" | null {
  const host = URL.parse(url)?.hostname;
  if (host === "api.crossref.org") return "crossref";
  if (host === "export.arxiv.org" || host === "rss.arxiv.org") return "arxiv";
  return null;
}

const TRANSIENT_CODES = new Set(["ECONNRESET", "EPIPE", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_SOCKET", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_BODY_TIMEOUT"]);

function transientTransport(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === "TimeoutError" || TRANSIENT_CODES.has((error as NodeJS.ErrnoException).code ?? "")) return true;
  if (error instanceof AggregateError) return error.errors.length > 0 && error.errors.every(transientTransport);
  return transientTransport(error.cause);
}

function youtubeFeed(input: string): boolean {
  const url = new URL(input);
  return url.protocol === "https:" && ["youtube.com", "www.youtube.com"].includes(url.hostname)
    && url.pathname === "/feeds/videos.xml" && /^UC[\w-]{22}$/.test(url.searchParams.get("channel_id") ?? "");
}

function transientResponse(input: string, res: GuardedResponse): boolean {
  // A working YouTube channel feed can intermittently return 404. Other missing URLs stay errors.
  return [500, 502, 503, 504].includes(res.status) || res.status === 404 && youtubeFeed(input) && youtubeFeed(res.url);
}

const services = {
  crossref: { gap: 1000, ready: 0, queue: Promise.resolve() },
  arxiv: { gap: 3000, ready: 0, queue: Promise.resolve() },
};

/** Jobs from different ticks can start together after a backlog. Serialize just these listings in
 * this process, even after a failed read. Waiting and a possible retry share the original deadline. */
export function fetchListing(input: string, opts: GuardedFetchOptions = {}): Promise<GuardedResponse> {
  const deadline = performance.now() + (opts.timeoutMs ?? 20_000);
  const key = listingService(input);
  if (!key) return readListing(input, opts, deadline, 1000);
  const service = services[key];
  const turn = service.queue.then(async () => {
    const wait = Math.ceil(service.ready - performance.now());
    if (wait > 0) await setTimeout(wait);
    if (performance.now() >= deadline) throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
    try {
      return await readListing(input, opts, deadline, service.gap);
    } finally {
      service.ready = performance.now() + service.gap;
    }
  });
  service.queue = turn.then(() => undefined, () => undefined);
  return turn;
}

async function readListing(input: string, opts: GuardedFetchOptions, deadline: number, delay: number): Promise<GuardedResponse> {
  const repeatable = (opts.method ?? "GET").toUpperCase() === "GET" && opts.body === undefined;
  for (let attempt = 0; ; attempt++) {
    const canRetry = () => repeatable && attempt === 0 && deadline - performance.now() > delay;
    try {
      // Listing addresses come from the source configuration, so a listed private feed host may serve them.
      const res = await guardedFetch(input, { ...opts, privateFeedHost: true, timeoutMs: Math.max(1, Math.floor(deadline - performance.now())) });
      if (!canRetry() || !transientResponse(input, res) || retryAfterSeconds(res)) return res;
    } catch (error) {
      if (!canRetry() || !transientTransport(error)) throw error;
    }
    await setTimeout(delay);
  }
}
