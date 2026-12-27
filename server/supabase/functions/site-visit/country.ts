// The country of a time zone ("America/Mexico_City" → "MX"), from the
// runtime's own list. The page says the browser's time zone; the visitor's
// address is never looked at, and the time zone is not kept.

type Regional = Intl.Locale & { getTimeZones?: () => string[] | undefined; timeZones?: string[] };

let known: Map<string, string> | null = null;

/** One name per zone: browsers say Asia/Kolkata or Asia/Calcutta. */
function oneName(zone: string): string {
  return new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone;
}

function countries(): Map<string, string> {
  const map = new Map<string, string>();
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (const a of letters) {
    for (const b of letters) {
      const place = new Intl.Locale(`und-${a}${b}`) as Regional;
      if (place.region !== a + b) continue; // An old name: UK, SU.
      for (const zone of place.getTimeZones?.() ?? place.timeZones ?? []) {
        try {
          const name = oneName(zone);
          if (!map.has(name)) map.set(name, a + b);
        } catch {
          // A zone the runtime lists and doesn't know.
        }
      }
    }
  }
  return map;
}

/** Null for anything that isn't a place's time zone (UTC, a made-up word). */
export function countryOf(zone: unknown): string | null {
  if (typeof zone !== "string" || !/^[A-Za-z_]{2,20}(\/[A-Za-z0-9_+-]{1,30}){1,2}$/.test(zone)) return null;
  try {
    known ??= countries();
    return known.get(oneName(zone)) ?? null;
  } catch {
    return null;
  }
}
