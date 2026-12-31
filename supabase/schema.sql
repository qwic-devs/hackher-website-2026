-- hackHer 2027 database.
-- Run in Supabase: SQL Editor > New query > paste all of this > Run.
-- Safe to run again after a change to the rules (it won't change columns on
-- tables that already exist).
--
-- Students log in first. Each one can have one draft and one application, and
-- can only see their own. Organizers read everything in the Supabase dashboard.

-- ─── Drafts: the "saved game" ───────────────────────────────────────────────
create table if not exists public.drafts (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  answers   jsonb not null check (jsonb_typeof(answers) = 'object' and length(answers::text) <= 20000),
  saved_at  timestamptz not null default now()
);

-- ─── Submitted applications ─────────────────────────────────────────────────
create table if not exists public.applications (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null unique references auth.users (id) on delete cascade,
  submitted_at         timestamptz not null default now(),

  first_name           text not null check (char_length(first_name) between 1 and 100),
  last_name            text not null check (char_length(last_name) between 1 and 100),
  email                text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone                text not null check (char_length(phone) between 7 and 30),
  school               text not null check (char_length(school) between 1 and 200),
  program              text not null check (char_length(program) between 1 and 200),
  year_of_study        text not null check (char_length(year_of_study) between 1 and 50),
  dietary_restrictions text[] not null default '{}' check (cardinality(dietary_restrictions) <= 20 and length(dietary_restrictions::text) <= 1000),
  dietary_other        text not null default '' check (char_length(dietary_other) <= 500),
  github               text not null default '' check (github = '' or (char_length(github) <= 300 and github ~ '^https://github\.com/[^/?#\s]+$')),
  linkedin             text not null default '' check (linkedin = '' or (char_length(linkedin) <= 300 and linkedin ~ '^https://www\.linkedin\.com/in/[^/?#\s]+$')),
  attendance           text not null check (attendance in ('in_person', 'online')),
  first_hackathon      boolean not null,
  why_hackher          text not null check (char_length(why_hackher) between 1 and 2000),
  project_story        text not null check (char_length(project_story) between 1 and 2000),

  resume_path          text not null check (resume_path = user_id::text || '/resume.pdf'),
  agreed_to_conduct    boolean not null check (agreed_to_conduct),
  -- True when they submit. If someone emails to opt out, change theirs to false.
  -- Only give sponsors resumes and links where this is true.
  agreed_to_share      boolean not null default false
);

-- ─── Who can do what ────────────────────────────────────────────────────────
alter table public.drafts enable row level security;
alter table public.applications enable row level security;

-- Nobody gets in without logging in. Logged-in students can't edit or delete
-- an application, or choose its id or submission time.
revoke all on public.drafts, public.applications from anon, authenticated;
grant select, insert, update, delete on public.drafts to authenticated;
grant select on public.applications to authenticated;
grant insert (
  user_id, first_name, last_name, email, phone, school, program, year_of_study,
  dietary_restrictions, dietary_other, github, linkedin, attendance, first_hackathon, why_hackher,
  project_story, resume_path, agreed_to_conduct, agreed_to_share
) on public.applications to authenticated;

drop policy if exists "Read own application" on public.applications;
create policy "Read own application" on public.applications
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Applications close at the end of Jan. 31st, EST.
create or replace function public.applications_open() returns boolean
  language sql stable set search_path = ''
  as $$ select now() < timestamptz '2027-02-1 00:00 America/Toronto' $$;
revoke execute on function public.applications_open() from public, anon;
grant execute on function public.applications_open() to authenticated;

drop policy if exists "Submit own application" on public.applications;
create policy "Submit own application" on public.applications
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.applications_open());

drop policy if exists "Read own draft" on public.drafts;
create policy "Read own draft" on public.drafts
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Delete own draft" on public.drafts;
create policy "Delete own draft" on public.drafts
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- Drafts stop once the application is in.
drop policy if exists "Start own draft" on public.drafts;
create policy "Start own draft" on public.drafts
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not exists (select 1 from public.applications a where a.user_id = (select auth.uid()))
  );

drop policy if exists "Update own draft" on public.drafts;
create policy "Update own draft" on public.drafts
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and not exists (select 1 from public.applications a where a.user_id = (select auth.uid()))
  );

-- ─── Resumes ────────────────────────────────────────────────────────────────
-- A private bucket: PDFs only, 5 MB max. Each student has one file,
-- <their user id>/resume.pdf, which they can replace until they submit.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- From the old version of this file, which let anyone upload.
drop policy if exists "Anyone can upload a resume" on storage.objects;

drop policy if exists "Read own resume" on storage.objects;
create policy "Read own resume" on storage.objects
  for select to authenticated
  using (bucket_id = 'resumes' and name = (select auth.uid())::text || '/resume.pdf');

drop policy if exists "Upload own resume" on storage.objects;
create policy "Upload own resume" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'resumes'
    and name = (select auth.uid())::text || '/resume.pdf'
    and not exists (select 1 from public.applications a where a.user_id = (select auth.uid()))
  );

drop policy if exists "Replace own resume" on storage.objects;
create policy "Replace own resume" on storage.objects
  for update to authenticated
  using (bucket_id = 'resumes' and name = (select auth.uid())::text || '/resume.pdf')
  with check (
    bucket_id = 'resumes'
    and name = (select auth.uid())::text || '/resume.pdf'
    and not exists (select 1 from public.applications a where a.user_id = (select auth.uid()))
  );