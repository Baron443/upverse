revoke all on table public.member_preferences from anon, authenticated;
revoke all on table public.member_activity_sessions from anon, authenticated;
revoke all on table public.member_content_events from anon, authenticated;

grant select, insert, update on table public.member_preferences to authenticated;
grant select, insert, update on table public.member_activity_sessions to authenticated;
grant select, insert on table public.member_content_events to authenticated;
