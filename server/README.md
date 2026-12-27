# The visit counter

The other end of `src/scripts/visits.ts`. It keeps one table, `site_visits`:
how many times each page was opened and each store button tapped, per day, app,
page, source, post, kind of device, country and language. There is no row per visitor;
the visitor's address is not looked at, and the time zone the browser says is
turned into a country and dropped.

It depends on nothing else, so any Supabase project can hold it. Since 27 December
2026 it is in Huglet's project, next to the app's own tables and apart from them;
Huglet's deploys leave it alone.

## Limits

The endpoint is public. Only `https://vitp15.github.io` is answered, bodies over
1 KB and words outside `lists.ts` are refused, and the usual robots are ignored.
One app, event and source counts to 20,000 a day, and a day has about 2,000 rows
at most (after that new ones lose their post, country and language).

An `open` is a page load, not a person: a reload counts again.

## Deploying

1. Run `server/supabase/migrations/0001_site_visits.sql` in the project (SQL
   editor in the dashboard). It can be run again without harm.
2. `supabase functions deploy site-visit --project-ref <ref> --no-verify-jwt --use-api --workdir server`
3. Check it: this answers 204 and adds one row, which the second line removes.

   ```bash
   curl -i https://<ref>.supabase.co/functions/v1/site-visit -H 'Origin: https://vitp15.github.io' \
     -A 'deploy check' -d '{"app":"mathine","event":"open","source":"other","post":"deploy-check","device":"desktop"}'
   ```
   ```sql
   delete from site_visits where post = 'deploy-check';
   ```
4. Put `https://<ref>.supabase.co/functions/v1/site-visit` in `ENDPOINT`
   (`src/scripts/visits.ts`) and publish the site.

A new app needs its slug in `functions/site-visit/lists.ts` and step 2 again.

## Reading it

```sql
-- The last 30 days: opened and tapped, per app and source.
select app, source,
       sum(count) filter (where event = 'open') as opened,
       sum(count) filter (where event = 'play') as play,
       sum(count) filter (where event = 'appstore') as appstore
  from site_visits
 where day > current_date - 30
 group by app, source order by opened desc nulls last;
```

## Testing

`server/test.sh` (needs Docker): the function's answers and the SQL, on a
throwaway database.
