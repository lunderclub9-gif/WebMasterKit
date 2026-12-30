-- WebMasterKit Optional Supabase Cloud Schema
-- Migration 001: Initial user-owned tables with strict Row Level Security (RLS).
-- Core tools never require this database. Apply only if enabling supabase or hybrid mode.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  locale text not null default 'en' check (locale in ('en', 'fr', 'ar')),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  tool_id text not null check (char_length(tool_id) <= 64),
  created_at timestamptz not null default now(),
  primary key (user_id, tool_id)
);

create table if not exists public.user_tool_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  tool_id text not null check (char_length(tool_id) <= 64),
  last_used_at timestamptz not null default now(),
  use_count integer not null default 1 check (use_count >= 1),
  primary key (user_id, tool_id)
);

create table if not exists public.user_presets (
  id text not null check (char_length(id) <= 80),
  user_id uuid not null references auth.users(id) on delete cascade,
  tool_id text not null check (char_length(tool_id) <= 64),
  name text not null check (char_length(name) <= 100),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.sync_metadata (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_synced_at timestamptz,
  schema_version integer not null default 1
);

-- Enable Row Level Security on every user-owned table
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_favorites enable row level security;
alter table public.user_tool_history enable row level security;
alter table public.user_presets enable row level security;
alter table public.sync_metadata enable row level security;

-- Least-privilege ownership policies (User A can never read or modify User B's rows)
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

create policy "prefs_select_own" on public.user_preferences for select using (auth.uid() = user_id);
create policy "prefs_insert_own" on public.user_preferences for insert with check (auth.uid() = user_id);
create policy "prefs_update_own" on public.user_preferences for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "prefs_delete_own" on public.user_preferences for delete using (auth.uid() = user_id);

create policy "favorites_select_own" on public.user_favorites for select using (auth.uid() = user_id);
create policy "favorites_insert_own" on public.user_favorites for insert with check (auth.uid() = user_id);
create policy "favorites_delete_own" on public.user_favorites for delete using (auth.uid() = user_id);

create policy "history_select_own" on public.user_tool_history for select using (auth.uid() = user_id);
create policy "history_insert_own" on public.user_tool_history for insert with check (auth.uid() = user_id);
create policy "history_update_own" on public.user_tool_history for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "history_delete_own" on public.user_tool_history for delete using (auth.uid() = user_id);

create policy "presets_select_own" on public.user_presets for select using (auth.uid() = user_id);
create policy "presets_insert_own" on public.user_presets for insert with check (auth.uid() = user_id);
create policy "presets_update_own" on public.user_presets for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "presets_delete_own" on public.user_presets for delete using (auth.uid() = user_id);

create policy "sync_meta_select_own" on public.sync_metadata for select using (auth.uid() = user_id);
create policy "sync_meta_insert_own" on public.sync_metadata for insert with check (auth.uid() = user_id);
create policy "sync_meta_update_own" on public.sync_metadata for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sync_meta_delete_own" on public.sync_metadata for delete using (auth.uid() = user_id);
