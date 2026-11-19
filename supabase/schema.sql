-- HackHer 2027 applications
-- Run this once in Supabase → SQL Editor → New query.
-- It's safe to re-run: every statement checks whether its object exists first.

-- ─── Table ──────────────────────────────────────────────────────────────────
create table if not exists public.applications (
  id                   uuid primary key,
  created_at           timestamptz not null default now(),

  -- Contact
  first_name           text not null check (char_length(first_name) between 1 and 100),
  last_name            text not null check (char_length(last_name) between 1 and 100),
  email                text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone                text not null check (char_length(phone) between 7 and 30),

  -- School
  school               text not null check (char_length(school) <= 200),
  program              text not null check (char_length(program) <= 200),
  year_of_study        text not null check (char_length(year_of_study) <= 50),

  -- Dietary
  dietary_restrictions text[] not null default '{}',
  dietary_other        text check (char_length(dietary_other) <= 500),

  -- Resume (path inside the "resumes" storage bucket)
  resume_path          text check (char_length(resume_path) <= 500),

  -- Application questions
  first_hackathon      boolean not null,
  why_hackher          text not null check (char_length(why_hackher) <= 2000),
  project_story        text not null check (char_length(project_story) <= 2000),

  -- Consent
  agreed_to_conduct    boolean not null check (agreed_to_conduct),
  agreed_to_share      boolean not null default false
);

-- One application per email, case-insensitively.
create unique index if not exists applications_email_unique
  on public.applications (lower(email));

-- ─── Row-level security ─────────────────────────────────────────────────────
-- The public (anon key) can submit an application but can't read, edit or
-- delete any. Organizers view applications in the Supabase dashboard, or
-- with the service-role key, which bypasses RLS.
alter table public.applications enable row level security;

drop policy if exists "Anyone can submit an application" on public.applications;
create policy "Anyone can submit an application"
  on public.applications
  for insert
  to anon, authenticated
  with check (true);

-- ─── Resume storage ─────────────────────────────────────────────────────────
-- A private bucket: PDFs only, 5 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- The public can upload into the bucket but can't list, download or overwrite.
drop policy if exists "Anyone can upload a resume" on storage.objects;
create policy "Anyone can upload a resume"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'resumes');
