// The site-visit function's answers, without a server or a database.
// Run by server/test.sh.

import { apps } from "../../src/data/apps.ts";
import { handle } from "../supabase/functions/site-visit/handler.ts";
import { APPS, SOURCES } from "../supabase/functions/site-visit/lists.ts";

const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/141.0 Mobile Safari/537.36";
const VISIT = { app: "mathine", event: "open", source: "tiktok", device: "android", lang: "es", tz: "America/Mexico_City" };

function eq(got: unknown, want: unknown) {
  const [a, b] = [JSON.stringify(got), JSON.stringify(want)];
  if (a !== b) throw new Error(`got ${a}, wanted ${b}`);
}

/** The answer's status, and what was counted (null: nothing). */
async function post(body: unknown, { origin = "https://vitp15.github.io", ua = PHONE, method = "POST" } = {}) {
  let counted: Record<string, string | null> | null = null;
  const headers: Record<string, string> = { "user-agent": ua, "content-type": "text/plain;charset=UTF-8" };
  if (origin) headers.origin = origin;
  const res = await handle(
    new Request("https://server.test/site-visit", {
      method,
      headers,
      body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
    }),
    (visit) => {
      counted = visit;
      return Promise.resolve();
    },
  );
  eq(res.headers.get("access-control-allow-origin"), "https://vitp15.github.io");
  return { status: res.status, counted: counted as Record<string, string | null> | null };
}

Deno.test("a visit is counted in fixed words", async () => {
  eq(await post(VISIT), {
    status: 204,
    counted: {
      p_app: "mathine", p_page: "app", p_event: "open", p_source: "tiktok", p_device: "android",
      p_country: "MX", p_post: null, p_lang: "es",
    },
  });
});

Deno.test("an unknown language or time zone is left out, the visit counts", async () => {
  const { counted } = await post({ ...VISIT, lang: "qq", tz: "UTC" });
  eq([counted?.p_country, counted?.p_lang], [null, null]);
  const { counted: other } = await post({ ...VISIT, lang: "<script>", tz: { a: 1 } });
  eq([other?.p_country, other?.p_lang], [null, null]);
});

Deno.test("the post the link was in, when it is a short name", async () => {
  eq((await post({ ...VISIT, post: "taxi-s11" })).counted?.p_post, "taxi-s11");
  for (const wrong of ["", "Taxi", "a b", "<script>", "x".repeat(33), { a: 1 }, 7]) {
    const { status, counted } = await post({ ...VISIT, post: wrong });
    eq([status, counted?.p_post], [204, null]);
  }
});

Deno.test("any other word is refused", async () => {
  for (
    const wrong of [
      { app: "someone-else" }, { app: "constructor" }, { app: ["mathine"] }, { page: "home" }, { event: "buy" },
      { source: "https://tiktok.com/@someone" }, { source: undefined }, { device: "tv" },
    ]
  ) eq(await post({ ...VISIT, ...wrong }), { status: 400, counted: null });
  for (const body of ["", "not json", "null", "7"]) eq(await post(body), { status: 400, counted: null });
});

Deno.test("the games page is opened, its store taps belong to a game", async () => {
  const games = { ...VISIT, app: "games", page: "games" };
  eq((await post(games)).counted?.p_app, "games");
  eq(await post({ ...games, event: "play" }), { status: 400, counted: null });
  const { counted } = await post({ ...games, app: "mathine", event: "play" });
  eq([counted?.p_app, counted?.p_page, counted?.p_event], ["mathine", "games", "play"]);
});

Deno.test("only the site, only POST, only a small body", async () => {
  eq(await post(VISIT, { origin: "https://example.com" }), { status: 403, counted: null });
  eq(await post(VISIT, { origin: "" }), { status: 403, counted: null });
  eq(await post(null, { method: "GET" }), { status: 405, counted: null });
  eq(await post(null, { method: "OPTIONS" }), { status: 204, counted: null });
  eq(await post({ ...VISIT, more: "x".repeat(1000) }), { status: 413, counted: null });
});

Deno.test("robots are not counted, phones named like one are", async () => {
  for (
    const ua of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "facebookexternalhit/1.1",
      "Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (compatible; Bytespider)", "WhatsApp/2.23", "",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/141.0 Safari/537.36",
    ]
  ) eq(await post(VISIT, { ua }), { status: 204, counted: null });
  const cubot = await post(VISIT, { ua: "Mozilla/5.0 (Linux; Android 13; CUBOT P80) Chrome/141.0 Mobile Safari/537.36" });
  eq(cubot.counted?.p_app, "mathine");
});

Deno.test("a count that fails does not show", async () => {
  const error = console.error;
  console.error = () => {};
  const req = new Request("https://server.test/", {
    method: "POST",
    headers: { origin: "https://vitp15.github.io", "user-agent": PHONE },
    body: JSON.stringify(VISIT),
  });
  eq((await handle(req, () => Promise.reject(new Error("down")))).status, 204);
  console.error = error;
});

Deno.test("the server's lists have every app and source of the site", async () => {
  eq(apps.map((a) => a.slug).filter((slug) => !APPS.includes(slug)), []);
  const script = await Deno.readTextFile(new URL("../../src/scripts/visits.ts", import.meta.url));
  const said = [...(/const SOURCES = \[(.*?)\]/s.exec(script)?.[1] ?? "").matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  eq([...said, "other", "direct"], SOURCES);
});
