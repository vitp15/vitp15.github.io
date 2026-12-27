// site-visit: counts the visits of vitp15.github.io. Kept apart from
// handler.ts so that the tests can call it without a server.

import { handle } from "./handler.ts";

Deno.serve((req) => handle(req));
