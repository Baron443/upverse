-- Expand the persisted dashboard preference to all four supported layouts.
alter table public.member_preferences
  drop constraint if exists member_preferences_dashboard_view_check;

alter table public.member_preferences
  add constraint member_preferences_dashboard_view_check
  check (dashboard_view = any (array['classic'::text, 'ninja'::text, 'curve'::text, 'diagram'::text]));
