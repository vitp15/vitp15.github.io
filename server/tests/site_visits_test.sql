-- The visit totals (migration 0001). Run by server/test.sh on a throwaway database.
create or replace function pg_temp.eq(what text, got anyelement, want anyelement) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'FAILED %: got %, wanted %', what, got, want; end if;
  raise notice 'ok  %', what;
end $$;
create or replace function pg_temp.total(p_app text, p_event text) returns bigint language sql as $$
  select coalesce(sum(count), 0) from public.site_visits where app = p_app and event = p_event
$$;
create or replace function pg_temp.refused(what text, query text) returns void language plpgsql as $$
begin
  begin
    execute query;
  exception when check_violation or insufficient_privilege then
    raise notice 'ok  %', what;
    return;
  end;
  raise exception 'FAILED %: it was accepted', what;
end $$;

set role service_role;
do $$
begin
  perform public.site_visit('mathine', 'app', 'open', 'tiktok', 'android', 'MX', 'es');
  perform public.site_visit('mathine', 'app', 'open', 'tiktok', 'android', 'MX', 'es');
  perform public.site_visit('mathine', 'app', 'play', 'tiktok', 'android', 'MX', 'es');
  perform public.site_visit('mathine', 'app', 'open', 'instagram', 'ios');
end $$;
reset role;

do $$
begin
  perform pg_temp.eq('the same visit twice is one row', (select count(*) from public.site_visits), 3::bigint);
  perform pg_temp.eq('...that says 2', (select count from public.site_visits
    where event = 'open' and source = 'tiktok'), 2);
  perform pg_temp.eq('the day is the UTC one', (select distinct day from public.site_visits),
    (now() at time zone 'UTC')::date);
  perform pg_temp.eq('no country or language is empty, not null', (select country || lang from public.site_visits
    where source = 'instagram'), '');
  perform pg_temp.eq('nothing about who, and no time of day', (select string_agg(column_name, ' ' order by ordinal_position)
    from information_schema.columns where table_schema = 'public' and table_name = 'site_visits'),
    'day app page event source post device country lang count');
end $$;

do $$
begin
  perform public.site_visit('mathine', 'app', 'open', 'reddit', 'android', 'MX', 'es', 'mathine-2027');
  perform public.site_visit('mathine', 'app', 'open', 'reddit', 'android', 'MX', 'es', 'mathine-s8');
  perform public.site_visit('mathine', 'app', 'open', 'reddit', 'android', 'MX', 'es');
  perform pg_temp.eq('two posts of one source are counted apart, and a link without one too',
    (select string_agg(post || ':' || count, ' ' order by post) from public.site_visits where source = 'reddit'),
    ':1 mathine-2027:1 mathine-s8:1');
end $$;

-- What a day can add up to.
truncate public.site_visits;
insert into public.site_visits (day, app, page, event, source, device, count)
values ((now() at time zone 'UTC')::date, 'huglet', 'app', 'open', 'direct', 'desktop', 19999),
       ((now() at time zone 'UTC')::date - 1, 'naova', 'app', 'open', 'direct', 'desktop', 20000);
do $$
begin
  perform public.site_visit('huglet', 'app', 'open', 'direct', 'ios', 'RO', 'ro');
  perform public.site_visit('huglet', 'app', 'open', 'direct', 'ios', 'RO', 'ro');
  perform pg_temp.eq('one app, event and source stops at 20,000 a day', pg_temp.total('huglet', 'open'), 20000::bigint);
  perform public.site_visit('huglet', 'app', 'play', 'direct', 'ios', 'RO', 'ro');
  perform public.site_visit('huglet', 'app', 'open', 'tiktok', 'ios', 'RO', 'ro');
  perform pg_temp.eq('...the other events still count', pg_temp.total('huglet', 'play'), 1::bigint);
  perform pg_temp.eq('...and the other sources', pg_temp.total('huglet', 'open'), 20001::bigint);
  perform public.site_visit('naova', 'app', 'open', 'direct', 'desktop');
  perform pg_temp.eq('a new day starts from zero', pg_temp.total('naova', 'open'), 20001::bigint);
end $$;

truncate public.site_visits;
do $$
declare
  a text;
  b text;
  n int := 0;
begin
  for a in select chr(64 + i) from generate_series(1, 26) i loop
    for b in select chr(64 + i) from generate_series(1, 26) i loop
      perform public.site_visit('solvyx', 'app', 'open', 'x', 'ios', a || b, l) from unnest(array['en', 'es', 'ro']) l;
      n := n + 3;
    end loop;
  end loop;
  perform pg_temp.eq('2,000 different rows a day, and one more without country and language',
    (select count(*) from public.site_visits), 2001::bigint);
  perform public.site_visit('solvyx', 'app', 'open', 'x', 'ios', 'ZZ', 'fr', 'a-post');
  n := n + 1;
  perform pg_temp.eq('...or without the post', (select count(*) from public.site_visits where post <> ''), 0::bigint);
  perform pg_temp.eq('...every visit is still counted', pg_temp.total('solvyx', 'open'), n::bigint);
  perform public.site_visit('solvyx', 'app', 'open', 'x', 'ios', 'AA', 'en');
  perform pg_temp.eq('...and a row that exists keeps its country', (select count from public.site_visits
    where country = 'AA' and lang = 'en'), 2);
end $$;

truncate public.site_visits;  -- a full day drops the post before looking at it
do $$
begin
  perform pg_temp.refused('an unknown event', $q$select public.site_visit('solvyx', 'app', 'buy', 'x', 'ios')$q$);
  perform pg_temp.refused('an unknown device', $q$select public.site_visit('solvyx', 'app', 'open', 'x', 'tv')$q$);
  perform pg_temp.refused('an app that is not a slug', $q$select public.site_visit('<b>', 'app', 'open', 'x', 'ios')$q$);
  perform pg_temp.refused('a source that is an address',
    $q$select public.site_visit('solvyx', 'app', 'open', 'https://x.com/someone', 'ios')$q$);
  perform pg_temp.refused('a post that is not a short name',
    $q$select public.site_visit('solvyx', 'app', 'open', 'x', 'ios', null, null, 'https://x.com/a')$q$);
  perform pg_temp.eq('row level security is on', (select relrowsecurity from pg_class
    where oid = 'public.site_visits'::regclass), true);
end $$;

set role anon;
select pg_temp.refused('anon cannot read', 'select * from public.site_visits');
select pg_temp.refused('anon cannot count', $q$select public.site_visit('solvyx', 'app', 'open', 'x', 'ios')$q$);
reset role;
set role authenticated;
select pg_temp.refused('a signed-in person cannot read', 'select * from public.site_visits');
select pg_temp.refused('a signed-in person cannot write', 'delete from public.site_visits');
select pg_temp.refused('a signed-in person cannot count', $q$select public.site_visit('solvyx', 'app', 'open', 'x', 'ios')$q$);
reset role;
