-- Execute after supabase/schema.sql in the target project.
-- This migration preserves existing events. Review other policies before deployment.
begin;

alter table public.analytics_events
  add column if not exists engaged_seconds integer,
  add column if not exists watch_seconds integer;

revoke all on table public.analytics_events from public, anon, authenticated;
grant insert (
  visitor_id, session_id, event_name, page_path, referrer_host, traffic_source,
  utm_medium, utm_campaign, project_name, video_name, video_progress,
  engaged_seconds, watch_seconds, device_type, viewport_width, viewport_height, metadata
) on public.analytics_events to anon, authenticated;

drop policy if exists "public can insert analytics events" on public.analytics_events;
drop policy if exists "validated analytics inserts" on public.analytics_events;
create policy "validated analytics inserts"
on public.analytics_events for insert to anon, authenticated
with check (
  event_name in (
    'session_start', 'page_view', 'click', 'whatsapp_click', 'project_open',
    'presentation_open', 'video_open', 'video_play', 'presentation_play',
    'video_25', 'video_50', 'video_75', 'video_complete', 'video_watch',
    'session_engagement', 'brief_send', 'brief_prepared', 'email_copy', 'reel_open'
  )
  and char_length(visitor_id) between 1 and 80
  and char_length(session_id) between 1 and 80
  and coalesce(char_length(page_path), 0) <= 240
  and coalesce(char_length(referrer_host), 0) <= 240
  and coalesce(char_length(traffic_source), 0) <= 240
  and coalesce(char_length(utm_medium), 0) <= 240
  and coalesce(char_length(utm_campaign), 0) <= 240
  and coalesce(char_length(project_name), 0) <= 240
  and coalesce(char_length(video_name), 0) <= 240
  and (engaged_seconds is null or engaged_seconds between 0 and 86400)
  and (watch_seconds is null or watch_seconds between 0 and 86400)
  and (viewport_width is null or viewport_width between 0 and 20000)
  and (viewport_height is null or viewport_height between 0 and 20000)
  and (device_type is null or device_type in ('mobile', 'tablet', 'desktop'))
  and octet_length(metadata::text) <= 2048
);

create or replace function public.analytics_overview(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  since_ts timestamptz;
  result jsonb;
begin
  if not public.is_analytics_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  since_ts := now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 365));
  with events as (
    select * from public.analytics_events where created_at >= since_ts
  ), session_times as (
    select session_id, coalesce(sum(engaged_seconds) filter (where event_name = 'session_engagement'), 0) as seconds
    from events group by session_id
  ), presentation_times as (
    select session_id, sum(watch_seconds) as seconds
    from events
    where event_name = 'video_watch' and video_name ilike '%apresenta%'
    group by session_id
  )
  select jsonb_build_object(
    'visitors', count(distinct visitor_id),
    'sessions', count(distinct session_id),
    'page_views', count(*) filter (where event_name = 'page_view'),
    'clicks', count(*) filter (where event_name = 'click'),
    'project_opens', count(*) filter (where event_name in ('project_open', 'video_open')),
    'video_plays', count(*) filter (where event_name in ('video_play', 'presentation_play')),
    'whatsapp_clicks', count(*) filter (where event_name = 'whatsapp_click'),
    'avg_session_seconds', coalesce((select round(avg(seconds), 1) from session_times), 0),
    'avg_presentation_watch_seconds', coalesce((select round(avg(seconds), 1) from presentation_times), 0)
  ) into result from events;
  return result;
end;
$$;
revoke all on function public.analytics_overview(integer) from public, anon;
grant execute on function public.analytics_overview(integer) to authenticated;

create or replace function public.analytics_top_videos(p_days integer default 30)
returns table (
  video_name text,
  plays bigint,
  completed bigint,
  completion_rate numeric
)
language plpgsql
security definer
set search_path = public
as $
begin
  if not public.is_analytics_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
  with grouped as (
    select
      e.video_name,
      count(*) filter (where e.event_name in ('video_play','presentation_play')) as plays,
      count(*) filter (where e.event_name = 'video_complete') as completed
    from public.analytics_events e
    where e.created_at >= now() - make_interval(days => greatest(coalesce(p_days, 30), 1))
      and e.video_name is not null
      and e.video_name <> ''
    group by e.video_name
  )
  select
    g.video_name,
    g.plays,
    g.completed,
    case when g.plays = 0 then 0 else round((g.completed::numeric / g.plays::numeric) * 100, 1) end
  from grouped g
  where g.plays > 0
  order by g.plays desc, g.video_name;
end;
$;

revoke all on function public.analytics_top_videos(integer) from public, anon;
grant execute on function public.analytics_top_videos(integer) to authenticated;

commit;

