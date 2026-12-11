-- UPVERSE profile identity, username permanence, and deletion requests.
-- Executed in the linked Supabase project on 2026-12-11.
create or replace function public.username_available(candidate text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
 if (select auth.uid()) is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if candidate is null or candidate !~ '^[A-Za-z0-9_]{3,20}$' then return false; end if;
 return not exists(select 1 from public.profiles p where lower(p.username)=lower(candidate));
end; $$;
revoke all on function public.username_available(text) from public;
revoke all on function public.username_available(text) from anon;
grant execute on function public.username_available(text) to authenticated;
create or replace function public.prevent_profile_username_change()
returns trigger language plpgsql set search_path = '' as $$
begin
 if old.username is not null and new.username is distinct from old.username then
  raise exception 'Le pseudo ne peut plus être modifié après sa création.' using errcode='23514';
 end if;
 return new;
end; $$;
drop trigger if exists profiles_username_immutable on public.profiles;
create trigger profiles_username_immutable before update of username on public.profiles
for each row execute function public.prevent_profile_username_change();
create table if not exists public.account_deletion_requests(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 status text not null default 'requested' check(status in ('requested','in_review','completed','cancelled')),
 created_at timestamptz not null default now()
);
create index if not exists account_deletion_requests_user_created_idx on public.account_deletion_requests(user_id,created_at desc);
alter table public.account_deletion_requests enable row level security;
grant select,insert on table public.account_deletion_requests to authenticated;
drop policy if exists account_deletion_requests_read_own on public.account_deletion_requests;
create policy account_deletion_requests_read_own on public.account_deletion_requests for select to authenticated using((select auth.uid())=user_id);
drop policy if exists account_deletion_requests_insert_own on public.account_deletion_requests;
create policy account_deletion_requests_insert_own on public.account_deletion_requests for insert to authenticated with check((select auth.uid())=user_id and status='requested');
