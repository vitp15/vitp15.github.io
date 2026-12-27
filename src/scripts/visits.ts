// Counts a page opened and its store buttons tapped, in fixed words: the app,
// the page, where the visit came from, the kind of device, the browser's
// language and its time zone (kept only as a country). No cookie, nothing
// stored, nothing about who. The other end is server/.

/** The `site-visit` function's address. Empty: nothing is sent. */
const ENDPOINT: string = '';

/** What `?s=` may say (the links in our profiles, posts and ads). */
const SOURCES = ['tiktok', 'instagram', 'youtube', 'facebook', 'reddit', 'x', 'ads'];

/** The sites and Android apps a visit without `?s=` is recognised by. */
const REFERRERS: Record<string, string[]> = {
  tiktok: ['tiktok.com', 'com.zhiliaoapp.musically', 'com.ss.android.ugc.trill'],
  instagram: ['instagram.com', 'com.instagram.android'],
  youtube: ['youtube.com', 'youtu.be', 'com.google.android.youtube'],
  facebook: ['facebook.com', 'fb.com', 'fb.me', 'com.facebook.katana'],
  reddit: ['reddit.com', 'redd.it', 'com.reddit.frontpage'],
  x: ['x.com', 'twitter.com', 't.co', 'com.twitter.android'],
};

/** Only the name leaves this function, never the address itself. */
function fromReferrer(referrer: string): string {
  if (!referrer) return 'direct';
  const host = /^(?:https?|android-app):\/\/([^/?#:]+)/i.exec(referrer)?.[1].toLowerCase() ?? '';
  const known = Object.entries(REFERRERS).find(([, hosts]) => hosts.some((h) => host === h || host.endsWith('.' + h)));
  return known ? known[0] : 'other';
}

const said = (new URLSearchParams(location.search).get('s') ?? '').toLowerCase();
const tagged = SOURCES.includes(said) ? said : null;
const source = tagged ?? fromReferrer(document.referrer);

const ua = navigator.userAgent;
const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const device = ios ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';

const { app, page = 'app' } = document.querySelector<HTMLElement>('[data-visit]')?.dataset ?? {};
const sent = new Set<string>();

/** Once per page load for each app and event: a second tap is the same person. */
function count(event: 'open' | 'play' | 'appstore', of = app) {
  if (!ENDPOINT || !of || sent.has(of + event)) return;
  sent.add(of + event);
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const lang = navigator.language.split('-')[0].toLowerCase();
    navigator.sendBeacon(ENDPOINT, JSON.stringify({ app: of, page, event, source, device, lang, tz }));
  } catch {
    // Counting never gets in the way of the page.
  }
}

for (const button of document.querySelectorAll<HTMLAnchorElement>('a[data-store]')) {
  const store = button.dataset.store as 'play' | 'appstore';
  button.addEventListener('click', () => count(store, button.closest<HTMLElement>('[data-app]')?.dataset.app));
  // Google Play keeps where the install came from, for its own reports.
  if (tagged && store === 'play') {
    const url = new URL(button.href);
    url.searchParams.set('referrer', `utm_source=${tagged}&utm_medium=social&utm_campaign=bio`);
    button.href = url.href;
  }
}

// The pages opened from this list came from the same place.
if (tagged) {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-keep-source] a[href^="/"]')) {
    const url = new URL(link.href);
    url.searchParams.set('s', tagged);
    link.href = url.href;
  }
}

// A page the browser loads ahead of time is opened only once it is shown.
if ((document as { prerendering?: boolean }).prerendering) {
  document.addEventListener('prerenderingchange', () => count('open'), { once: true });
} else {
  count('open');
}
