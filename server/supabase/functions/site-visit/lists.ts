// Everything the counter accepts. A word that isn't here is refused, so a new
// app in src/data/apps.ts needs its slug here too, and a new deploy
// (server/tests/function_test.ts fails until it has it).

export const APPS = [
  "moneymanager",
  "huglet",
  "orewalk",
  "solvyx",
  "mathine",
  "impossible-taxi",
  "sliceward",
  "naova",
  "imnuri-tineret-cahul",
];

/** Pages of several apps: only opened, a tap on a store button there counts for its app. */
export const COLLECTIONS = ["games"];

/** The page it happened on: an app's own page, Solvyx's duel link, or /games/. */
export const PAGES = ["app", "duel", "games"];

export const EVENTS = ["open", "play", "appstore"];

/** What `?s=` may say, and "other" (another site) and "direct" (nothing known). */
export const SOURCES = ["tiktok", "instagram", "youtube", "facebook", "reddit", "x", "ads", "other", "direct"];

export const DEVICES = ["android", "ios", "desktop"];

/** ISO 639-1, and Filipino, which has no two-letter code. Anything else is counted as not known. */
export const LANGUAGES = new Set(
  ("aa ab ae af ak am an ar as av ay az ba be bg bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee " +
    "el en eo es et eu fa ff fi fil fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is " +
    "it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr " +
    "ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg " +
    "si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa " +
    "wo xh yi yo za zh zu").split(" "),
);
