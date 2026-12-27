-- What the pages of vitp15.github.io count: pages opened and store buttons
-- tapped, as totals per day. One row is "how many", never "who": there is no
-- row per visitor, no address, no identifier, no time of day.
--
-- Written only by the `site-visit` function (service role). The fixed lists
-- (apps, pages, sources, languages) are checked there; here only the shape.
--
-- Can be run again without harm, on any Postgres of a Supabase project.

create table if not exists public.site_visits (
  day     date not null,  -- UTC
  app     text not null check (app ~ '^[a-z0-9-]{1,40}$'),
  page    text not null check (page ~ '^[a-z]{1,20}$'),
  event   text not null check (event in ('open', 'play', 'appstore')),
  source  text not null check (source ~ '^[a-z]{1,20}$'),
  post    text not null default '' check (post ~ '^[a-z0-9-]{0,32}$'),  -- our post the link was in, '' = not said
  device  text not null check (device in ('android', 'ios', 'desktop')),
  country text not null default '' check (country ~ '^([A-Z]{2})?$'),  -- '' = not known
  lang    text not null default '' check (lang ~ '^([a-z]{2,3})?$'),
  count   integer not null default 0,
  primary key (day, app, event, source, post, page, device, country, lang)
);

alter table public.site_visits enable row level security;
revoke all on public.site_visits from public, anon, authenticated;
grant select, insert, update, delete on public.site_visits to service_role;

-- Adds one. The endpoint is public and looks at no address, so what it can
-- add up to is limited here:
--   * one app, event and source counts to 20,000 a day; past that it stops;
--   * a day has 2,000 different rows at most; after that, whatever would make
--     a new one is counted without its post, country and language.
create or replace function public.site_visit(
  p_app text, p_page text, p_event text, p_source text, p_device text,
  p_country text default null, p_lang text default null, p_post text default null)
returns void
language plpgsql volatile security invoker set search_path = '' as $$
declare
  v_day     date := (now() at time zone 'UTC')::date;
  v_country text := coalesce(p_country, '');
  v_lang    text := coalesce(p_lang, '');
  v_post    text := coalesce(p_post, '');
begin
  if (select coalesce(sum(t.count), 0) from public.site_visits t
       where t.day = v_day and t.app = p_app and t.event = p_event and t.source = p_source) >= 20000 then
    return;
  end if;
  if not exists (
       select 1 from public.site_visits t
        where t.day = v_day and t.app = p_app and t.event = p_event and t.source = p_source
          and t.post = v_post and t.page = p_page and t.device = p_device and t.country = v_country and t.lang = v_lang)
     and (select count(*) from public.site_visits t where t.day = v_day) >= 2000 then
    v_country := '';
    v_lang := '';
    v_post := '';
  end if;
  insert into public.site_visits as t (day, app, page, event, source, post, device, country, lang, count)
  values (v_day, p_app, p_page, p_event, p_source, v_post, p_device, v_country, v_lang, 1)
  on conflict (day, app, event, source, post, page, device, country, lang) do update
    set count = t.count + 1;
end; $$;

revoke all on function public.site_visit(text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.site_visit(text, text, text, text, text, text, text, text) to service_role;
