-- Milestone 1 backend schema for mobile video editor
-- Compatible with Supabase Postgres (no gen_random_bytes dependency)

-- Extensions
create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type public.asset_status as enum ('uploading', 'processing', 'ready', 'failed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.job_type as enum ('proxy', 'render');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.job_status as enum ('queued', 'running', 'done', 'failed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.upload_session_status as enum ('pending', 'uploaded', 'finalized', 'failed');
exception when duplicate_object then null;
end $$;

-- Helper: updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Tables

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  name text not null,
  cover_thumb_path text,
  timeline_json jsonb not null default '{}'::jsonb,
  asset_order jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  project_id uuid not null references public.projects(id) on delete cascade,

  original_bucket text not null default 'originals',
  original_path text not null,
  proxy_bucket text not null default 'proxies',
  proxy_path text,
  thumb_bucket text not null default 'thumbs',
  thumb_path text,

  filename text not null,
  mime_type text not null,
  size_bytes bigint,

  duration_ms integer,
  width integer,
  height integer,
  fps numeric,

  status public.asset_status not null default 'uploading',

  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  project_id uuid references public.projects(id) on delete cascade,

  type public.job_type not null,
  status public.job_status not null default 'queued',
  progress integer not null default 0,

  input_json jsonb not null default '{}'::jsonb,
  output_bucket text,
  output_path text,

  error_message text,

  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists public.upload_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  asset_id uuid references public.assets(id) on delete set null,

  bucket_name text not null default 'originals',
  storage_path text not null,
  filename text not null,
  mime_type text not null,
  size_bytes bigint,

  status public.upload_session_status not null default 'pending',

  -- FIX: avoid gen_random_bytes(). Use uuid-based token.
  upload_token text not null default replace(gen_random_uuid()::text, '-', ''),

  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Indexes (useful)
create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_assets_project_id on public.assets(project_id);
create index if not exists idx_assets_user_id on public.assets(user_id);
create index if not exists idx_jobs_project_id on public.jobs(project_id);
create index if not exists idx_jobs_user_id on public.jobs(user_id);
create index if not exists idx_upload_sessions_project_id on public.upload_sessions(project_id);
create index if not exists idx_upload_sessions_user_id on public.upload_sessions(user_id);
create index if not exists idx_upload_sessions_token on public.upload_sessions(upload_token);

-- updated_at triggers
drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists trg_assets_updated_at on public.assets;
create trigger trg_assets_updated_at
before update on public.assets
for each row execute function public.set_updated_at();

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at
before update on public.jobs
for each row execute function public.set_updated_at();

drop trigger if exists trg_upload_sessions_updated_at on public.upload_sessions;
create trigger trg_upload_sessions_updated_at
before update on public.upload_sessions
for each row execute function public.set_updated_at();

-- RLS
alter table public.projects enable row level security;
alter table public.assets enable row level security;
alter table public.jobs enable row level security;
alter table public.upload_sessions enable row level security;

-- Policies: projects
drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own"
on public.projects for select
using (user_id = auth.uid());

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
on public.projects for insert
with check (user_id = auth.uid());

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
on public.projects for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
on public.projects for delete
using (user_id = auth.uid());

-- Policies: assets
drop policy if exists "assets_select_own" on public.assets;
create policy "assets_select_own"
on public.assets for select
using (user_id = auth.uid());

drop policy if exists "assets_insert_own" on public.assets;
create policy "assets_insert_own"
on public.assets for insert
with check (user_id = auth.uid());

drop policy if exists "assets_update_own" on public.assets;
create policy "assets_update_own"
on public.assets for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "assets_delete_own" on public.assets;
create policy "assets_delete_own"
on public.assets for delete
using (user_id = auth.uid());

-- Policies: jobs
drop policy if exists "jobs_select_own" on public.jobs;
create policy "jobs_select_own"
on public.jobs for select
using (user_id = auth.uid());

drop policy if exists "jobs_insert_own" on public.jobs;
create policy "jobs_insert_own"
on public.jobs for insert
with check (user_id = auth.uid());

drop policy if exists "jobs_update_own" on public.jobs;
create policy "jobs_update_own"
on public.jobs for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "jobs_delete_own" on public.jobs;
create policy "jobs_delete_own"
on public.jobs for delete
using (user_id = auth.uid());

-- Policies: upload_sessions
drop policy if exists "upload_sessions_select_own" on public.upload_sessions;
create policy "upload_sessions_select_own"
on public.upload_sessions for select
using (user_id = auth.uid());

drop policy if exists "upload_sessions_insert_own" on public.upload_sessions;
create policy "upload_sessions_insert_own"
on public.upload_sessions for insert
with check (user_id = auth.uid());

drop policy if exists "upload_sessions_update_own" on public.upload_sessions;
create policy "upload_sessions_update_own"
on public.upload_sessions for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "upload_sessions_delete_own" on public.upload_sessions;
create policy "upload_sessions_delete_own"
on public.upload_sessions for delete
using (user_id = auth.uid());
