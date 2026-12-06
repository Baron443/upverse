-- UPVERSE database draft v0.1 — PostgreSQL / Supabase
-- REVIEW BEFORE RUNNING. This file does not provision a Supabase project.
-- Keep privileged keys out of the browser and out of Git.

begin;

create extension if not exists pgcrypto;

-- Private data is deliberately outside the API-exposed public schema.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create type public.app_role as enum ('owner','admin','editor','moderator','translator','member');
create type public.publication_status as enum ('draft','review','approved','published','archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  preferred_language text not null default 'fr',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.contents (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  content_type text not null default 'article' check (content_type in ('article','snipling_law','page')),
  status public.publication_status not null default 'draft',
  author_id uuid references auth.users(id) on delete set null,
  cover_image text,
  reading_minutes integer check (reading_minutes is null or reading_minutes > 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_translations (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.contents(id) on delete cascade,
  language_code text not null,
  title text not null,
  summary text,
  body jsonb not null default '[]'::jsonb,
  status public.publication_status not null default 'draft',
  updated_at timestamptz not null default now(),
  unique (content_id, language_code)
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  status public.publication_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.quiz_translations (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  language_code text not null,
  title text not null,
  description text,
  unique (quiz_id, language_code)
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  position integer not null check (position > 0),
  explanation text,
  unique (quiz_id, position)
);

create table public.quiz_question_translations (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  language_code text not null,
  prompt text not null,
  unique (question_id, language_code)
);

create table public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  position integer not null check (position > 0),
  unique (question_id, position)
);

create table public.quiz_option_translations (
  id uuid primary key default gen_random_uuid(),
  option_id uuid not null references public.quiz_options(id) on delete cascade,
  language_code text not null,
  option_text text not null,
  unique (option_id, language_code)
);

-- Correct answers must never be readable by anon/authenticated clients.
-- Only trusted server-side code (for example a Supabase Edge Function using
-- the service_role secret) may read this table to grade submissions.
create table private.quiz_answer_keys (
  question_id uuid primary key references public.quiz_questions(id) on delete cascade,
  correct_option_id uuid not null references public.quiz_options(id) on delete cascade
);
alter table private.quiz_answer_keys enable row level security;
revoke all on table private.quiz_answer_keys from public, anon, authenticated;
grant select, insert, update, delete on table private.quiz_answer_keys to service_role;

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  score numeric(6,2) not null default 0,
  answers jsonb not null default '{}'::jsonb,
  completed_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  content_id uuid not null references public.contents(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, content_id)
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  duration_days integer check (duration_days is null or duration_days > 0),
  level text,
  status public.publication_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.challenge_translations (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  language_code text not null,
  title text not null,
  description text,
  instructions text,
  unique (challenge_id, language_code)
);

create table public.user_challenges (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  status text not null default 'active' check (status in ('active','completed','abandoned')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  primary key (user_id, challenge_id)
);

create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  level text,
  status public.publication_status not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.learning_path_translations (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  language_code text not null,
  title text not null,
  description text,
  unique (path_id, language_code)
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  position integer not null check (position > 0),
  status public.publication_status not null default 'draft',
  unique (path_id, position)
);

create table public.lesson_translations (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  language_code text not null,
  title text not null,
  body jsonb not null default '[]'::jsonb,
  unique (lesson_id, language_code)
);

create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz,
  primary key (user_id, lesson_id)
);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(body) between 1 and 5000),
  status text not null default 'pending' check (status in ('pending','published','hidden','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.community_posts(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  moderator_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index contents_status_published_idx on public.contents(status, published_at desc);
create index content_translations_language_idx on public.content_translations(language_code);
create index quiz_questions_quiz_idx on public.quiz_questions(quiz_id, position);
create index lessons_path_idx on public.lessons(path_id, position);
create index community_posts_status_idx on public.community_posts(status, created_at desc);

-- Create a profile when an Auth user is created.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''));
  insert into public.user_roles (user_id, role) values (new.id, 'member');
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Role check helper. Role assignment itself must remain restricted to the owner.
create or replace function public.has_role(required_role public.app_role)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = required_role
  );
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid())
      and role in ('owner','admin','editor','moderator','translator')
  );
$$;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.contents enable row level security;
alter table public.content_translations enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_translations enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_question_translations enable row level security;
alter table public.quiz_options enable row level security;
alter table public.quiz_option_translations enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.favorites enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_translations enable row level security;
alter table public.user_challenges enable row level security;
alter table public.learning_paths enable row level security;
alter table public.learning_path_translations enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_translations enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.community_posts enable row level security;
alter table public.moderation_reports enable row level security;

-- Profiles: members can read/update their own profile only.
create policy "profile_read_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profile_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Roles: a user can see their own roles. Only owner can manage role assignments.
create policy "roles_read_own" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));
create policy "roles_manage_owner" on public.user_roles for all to authenticated
using (public.has_role('owner')) with check (public.has_role('owner'));

-- Public can read published editorial content and published translations.
create policy "categories_read_public" on public.categories for select to anon, authenticated using (true);
create policy "contents_read_published" on public.contents for select to anon, authenticated using (status = 'published' or public.is_staff());
create policy "contents_manage_editorial" on public.contents for all to authenticated
using (public.has_role('owner') or public.has_role('admin') or public.has_role('editor'))
with check (public.has_role('owner') or public.has_role('admin') or public.has_role('editor'));
create policy "content_translations_read_published" on public.content_translations for select to anon, authenticated
using (status = 'published' or public.is_staff());
create policy "content_translations_manage_editorial" on public.content_translations for all to authenticated
using (public.has_role('owner') or public.has_role('admin') or public.has_role('editor') or public.has_role('translator'))
with check (public.has_role('owner') or public.has_role('admin') or public.has_role('editor') or public.has_role('translator'));

-- Quiz, challenge and learning catalogues: only published material is public.
create policy "quiz_read_public" on public.quizzes for select to anon, authenticated using (status = 'published' or public.is_staff());
create policy "quiz_manage_editorial" on public.quizzes for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "quiz_translations_read" on public.quiz_translations for select to anon, authenticated using (exists(select 1 from public.quizzes q where q.id=quiz_id and (q.status='published' or public.is_staff())));
create policy "quiz_translations_manage" on public.quiz_translations for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "questions_read" on public.quiz_questions for select to anon, authenticated using (exists(select 1 from public.quizzes q where q.id=quiz_id and (q.status='published' or public.is_staff())));
create policy "questions_manage" on public.quiz_questions for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "question_translations_read" on public.quiz_question_translations for select to anon, authenticated using (exists(select 1 from public.quiz_questions qq join public.quizzes q on q.id=qq.quiz_id where qq.id=question_id and (q.status='published' or public.is_staff())));
create policy "question_translations_manage" on public.quiz_question_translations for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "options_read" on public.quiz_options for select to anon, authenticated using (exists(select 1 from public.quiz_questions qq join public.quizzes q on q.id=qq.quiz_id where qq.id=question_id and (q.status='published' or public.is_staff())));
create policy "options_manage" on public.quiz_options for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "option_translations_read" on public.quiz_option_translations for select to anon, authenticated using (exists(select 1 from public.quiz_options qo join public.quiz_questions qq on qq.id=qo.question_id join public.quizzes q on q.id=qq.quiz_id where qo.id=option_id and (q.status='published' or public.is_staff())));
create policy "option_translations_manage" on public.quiz_option_translations for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Private member data.
-- Members may read their own results. Quiz attempts are inserted by a trusted
-- server-side grading function only; clients cannot forge scores or edit attempts.
create policy "attempts_read_own" on public.quiz_attempts
for select to authenticated using (user_id = (select auth.uid()));
create policy "favorites_own" on public.favorites for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user_challenges_own" on public.user_challenges for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "lesson_progress_own" on public.lesson_progress for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "challenges_read_public" on public.challenges for select to anon, authenticated using (status='published' or public.is_staff());
create policy "challenges_manage" on public.challenges for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "challenge_translations_read" on public.challenge_translations for select to anon, authenticated using (exists(select 1 from public.challenges c where c.id=challenge_id and (c.status='published' or public.is_staff())));
create policy "challenge_translations_manage" on public.challenge_translations for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "paths_read_public" on public.learning_paths for select to anon, authenticated using (status='published' or public.is_staff());
create policy "paths_manage" on public.learning_paths for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "path_translations_read" on public.learning_path_translations for select to anon, authenticated using (exists(select 1 from public.learning_paths p where p.id=path_id and (p.status='published' or public.is_staff())));
create policy "path_translations_manage" on public.learning_path_translations for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "lessons_read_public" on public.lessons for select to anon, authenticated using (status='published' or public.is_staff());
create policy "lessons_manage" on public.lessons for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "lesson_translations_read" on public.lesson_translations for select to anon, authenticated using (exists(select 1 from public.lessons l where l.id=lesson_id and (l.status='published' or public.is_staff())));
create policy "lesson_translations_manage" on public.lesson_translations for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Community: authors can create/read their own pending posts; public sees published posts.
create policy "community_read_visible" on public.community_posts for select to anon, authenticated
using (status='published' or author_id=(select auth.uid()) or public.has_role('owner') or public.has_role('admin') or public.has_role('moderator'));
create policy "community_create_own" on public.community_posts for insert to authenticated with check (author_id=(select auth.uid()) and status='pending');
create policy "community_update_own_pending" on public.community_posts for update to authenticated
using (author_id=(select auth.uid()) and status='pending') with check (author_id=(select auth.uid()) and status='pending');
create policy "community_moderate" on public.community_posts for update to authenticated
using (public.has_role('owner') or public.has_role('admin') or public.has_role('moderator'))
with check (public.has_role('owner') or public.has_role('admin') or public.has_role('moderator'));
create policy "reports_create_own" on public.moderation_reports for insert to authenticated with check (reporter_id=(select auth.uid()));
create policy "reports_read_staff" on public.moderation_reports for select to authenticated using (public.has_role('owner') or public.has_role('admin') or public.has_role('moderator'));
create policy "reports_update_staff" on public.moderation_reports for update to authenticated
using (public.has_role('owner') or public.has_role('admin') or public.has_role('moderator'))
with check (public.has_role('owner') or public.has_role('admin') or public.has_role('moderator'));

-- NOTE: This first draft should receive a security review and automated RLS tests
-- before it is run against a production project. Add audit logs, rate limits,
-- content workflow transition validation, and storage bucket policies in later migrations.


-- OWNER BOOTSTRAP (manual, once only):
-- 1) Create your own account through Supabase Auth.
-- 2) In the Supabase SQL Editor, obtain your user's UUID from Authentication > Users.
-- 3) Replace the UUID below and run this statement while signed in as the project owner.
-- Never expose this operation through a public signup form or browser code.
-- insert into public.user_roles (user_id, role)
-- values ('REPLACE-WITH-YOUR-AUTH-USER-UUID'::uuid, 'owner')
-- on conflict do nothing;
--
-- QUIZ GRADING:
-- Public clients can read quiz_options but cannot read private.quiz_answer_keys.
-- Grade quiz submissions in a trusted Edge Function; never send the service_role
-- key to the browser. Validate question/option membership and calculate score server-side.


commit;
