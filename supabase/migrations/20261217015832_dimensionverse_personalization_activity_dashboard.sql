create table if not exists public.member_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dashboard_view text not null default 'classic'
    check (dashboard_view in ('classic','ninja')),
  background_blur smallint not null default 18
    check (background_blur between 0 and 32),
  theme_mode text not null default 'system'
    check (theme_mode in ('light','dark','system')),
  interest_slugs text[] not null default '{}'::text[],
  updated_at timestamptz not null default now()
);

create table if not exists public.member_activity_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_key uuid not null,
  route_path text not null,
  category_slug text,
  content_slug text,
  started_at timestamptz not null default now(),
  last_heartbeat_at timestamptz not null default now(),
  seconds_spent integer not null default 0
    check (seconds_spent between 0 and 14400),
  created_at timestamptz not null default now(),
  unique (user_id, session_key)
);

create index if not exists member_activity_user_time_idx
  on public.member_activity_sessions (user_id, started_at desc);
create index if not exists member_activity_user_category_idx
  on public.member_activity_sessions (user_id, category_slug, started_at desc);

create table if not exists public.member_content_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid references public.contents(id) on delete cascade,
  category_slug text,
  event_type text not null
    check (event_type in ('impression','open','save','dismiss','share','complete')),
  created_at timestamptz not null default now()
);

create index if not exists member_content_events_user_time_idx
  on public.member_content_events (user_id, created_at desc);
create index if not exists member_content_events_user_category_idx
  on public.member_content_events (user_id, category_slug, created_at desc);

alter table public.member_preferences enable row level security;
alter table public.member_activity_sessions enable row level security;
alter table public.member_content_events enable row level security;

create policy member_preferences_select_own on public.member_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy member_preferences_insert_own on public.member_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy member_preferences_update_own on public.member_preferences
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy member_activity_select_own on public.member_activity_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy member_activity_insert_own on public.member_activity_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy member_activity_update_own on public.member_activity_sessions
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy member_content_events_select_own on public.member_content_events
  for select to authenticated using ((select auth.uid()) = user_id);
create policy member_content_events_insert_own on public.member_content_events
  for insert to authenticated with check ((select auth.uid()) = user_id);

grant select, insert, update on public.member_preferences to authenticated;
grant select, insert, update on public.member_activity_sessions to authenticated;
grant select, insert on public.member_content_events to authenticated;
