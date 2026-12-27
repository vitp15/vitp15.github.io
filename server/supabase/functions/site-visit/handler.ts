// What the function does with a request (index.ts serves it): a page of
// vitp15.github.io says that it was opened, or that one of its store buttons
// was tapped, in fixed words. No cookie, no identifier, no address looked at;
// only totals per day are kept (migration 0001).
//
// Request:  POST { "app": "mathine", "page"?: "app", "event": "open"|"play"|"appstore",
//                  "source": "tiktok"|…|"other"|"direct", "post"?: "taxi-s11", "device": "android"|"ios"|"desktop",
//                  "lang"?: "ro", "tz"?: "Europe/Bucharest" }
// Answer:   204, always, once the request makes sense.
//
// Public, so it trusts nothing: only the site may call it from a browser, a
// body over 1 KB is not read, every word is checked against lists.ts, and the
// database limits what a day can add up to.

import { countryOf } from "./country.ts";
import { APPS, COLLECTIONS, DEVICES, EVENTS, LANGUAGES, PAGES, SOURCES } from "./lists.ts";

const SITE = "https://vitp15.github.io";
const MAX_BODY = 1000;
// "Cubot" is a make of phone.
const BOTS = /(?<!cu)bot\b|crawl|spider|slurp|externalhit|externalagent|inspectiontool|googleother|lighthouse|headless|^whatsapp|^$/i;

const headers = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Vary": "Origin",
};
const answer = (status: number) => new Response(null, { status, headers });

/** The body, or null when it is longer than it can honestly be. */
async function smallBody(req: Request): Promise<string | null> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return null;
  const reader = req.body?.getReader();
  if (!reader) return "";
  const parts: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  return await new Blob(parts as BlobPart[]).text();
}

/** The short name of one of our posts: letters, digits and dashes. Anything else is left out. */
const POST = /^[a-z0-9-]{1,32}$/;

const oneOf = (list: string[], word: unknown) => typeof word === "string" && list.includes(word) ? word : null;

async function add(visit: Record<string, string | null>) {
  // Both are set by Supabase itself.
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/site_visit`, {
    method: "POST",
    headers: { "apikey": key, "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(visit),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  await res.body?.cancel();
}

export async function handle(req: Request, count: typeof add = add): Promise<Response> {
  if (req.method === "OPTIONS") return answer(204);
  if (req.method !== "POST") return answer(405);
  if (req.headers.get("origin") !== SITE) return answer(403);

  let b: Record<string, unknown>;
  try {
    // sendBeacon posts text/plain (no preflight): the body is JSON anyway.
    const text = await smallBody(req);
    if (text === null) return answer(413);
    b = JSON.parse(text);
    if (!b || typeof b !== "object") return answer(400);
  } catch {
    return answer(400);
  }
  if (BOTS.test(req.headers.get("user-agent") ?? "")) return answer(204);

  const event = oneOf(EVENTS, b.event);
  const app = oneOf(event === "open" ? [...APPS, ...COLLECTIONS] : APPS, b.app);
  const page = oneOf(PAGES, b.page ?? "app");
  const source = oneOf(SOURCES, b.source);
  const device = oneOf(DEVICES, b.device);
  if (!app || !page || !event || !source || !device) return answer(400);

  try {
    await count({
      p_app: app,
      p_page: page,
      p_event: event,
      p_source: source,
      p_device: device,
      p_country: countryOf(b.tz),
      p_post: typeof b.post === "string" && POST.test(b.post) ? b.post : null,
      p_lang: typeof b.lang === "string" && LANGUAGES.has(b.lang) ? b.lang : null,
    });
  } catch (e) {
    console.error("site-visit", e instanceof Error ? e.message : e);
  }
  return answer(204);
}
