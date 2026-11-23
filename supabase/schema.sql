-- Bobo Raghuvir content schema.
-- Run this in the Supabase SQL editor for a new project, or again after a schema change.
-- It is safe to run again: tables, columns, grants, and policies are created only if missing.
-- It does not insert biography, series, artwork, or homepage rows.
--
-- After it succeeds:
-- 1. Authentication → Providers → Email stays enabled.
-- 2. Authentication → Users → Add user. Create the editor account there.
--    Turn on "Auto Confirm" if the project has no email service yet.
-- 3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
-- The anon key can read these tables. Only a signed-in editor can write.

create table if not exists public.artist_bio (
  id uuid primary key default gen_random_uuid(),
  portrait_url text,
  bio_text text,
  style_text text,
  background_notes text,
  updated_at timestamptz not null default now()
);

alter table public.artist_bio add column if not exists background_notes text;

create table if not exists public.series (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  cover_image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series (id) on delete cascade,
  title text not null,
  medium text,
  size text,
  price text,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists artworks_series_id_idx on public.artworks (series_id);

alter table public.artist_bio enable row level security;
alter table public.series enable row level security;
alter table public.artworks enable row level security;

grant select on public.artist_bio, public.series, public.artworks to anon, authenticated;
grant insert, update, delete on public.artist_bio, public.series, public.artworks to authenticated;

drop policy if exists "Public reads artist bio" on public.artist_bio;
drop policy if exists "Editors write artist bio" on public.artist_bio;
drop policy if exists "Public reads series" on public.series;
drop policy if exists "Editors write series" on public.series;
drop policy if exists "Public reads artworks" on public.artworks;
drop policy if exists "Editors write artworks" on public.artworks;

create policy "Public reads artist bio"
  on public.artist_bio for select
  to anon, authenticated
  using (true);

create policy "Editors write artist bio"
  on public.artist_bio for all
  to authenticated
  using (true)
  with check (true);

create policy "Public reads series"
  on public.series for select
  to anon, authenticated
  using (true);

create policy "Editors write series"
  on public.series for all
  to authenticated
  using (true)
  with check (true);

create policy "Public reads artworks"
  on public.artworks for select
  to anon, authenticated
  using (true);

create policy "Editors write artworks"
  on public.artworks for all
  to authenticated
  using (true)
  with check (true);

insert into storage.buckets (id, name, public, file_size_limit)
values ('artwork-media', 'artwork-media', true, 10485760)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

drop policy if exists "Public reads artwork media" on storage.objects;
drop policy if exists "Editors insert artwork media" on storage.objects;
drop policy if exists "Editors update artwork media" on storage.objects;
drop policy if exists "Editors delete artwork media" on storage.objects;

create policy "Public reads artwork media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'artwork-media');

create policy "Editors insert artwork media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'artwork-media');

create policy "Editors update artwork media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'artwork-media')
  with check (bucket_id = 'artwork-media');

create policy "Editors delete artwork media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'artwork-media');

-- Homepage featured series.
-- Existing projects that already ran this file can run this block on its own.
-- Until the table exists, the homepage keeps showing the first series.
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  featured_series_id uuid references public.series (id) on delete set null
);

alter table public.site_settings
  add column if not exists featured_series_id uuid references public.series (id) on delete set null;

alter table public.site_settings enable row level security;

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

drop policy if exists "Public reads site settings" on public.site_settings;
drop policy if exists "Editors write site settings" on public.site_settings;

create policy "Public reads site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Editors write site settings"
  on public.site_settings for all
  to authenticated
  using (true)
  with check (true);

-- The homepage row is created by the admin save, not by this script.
-- Reload the API schema cache so a newly created table is visible immediately.
notify pgrst, 'reload schema';
