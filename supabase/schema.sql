-- Bobo Raghuvir content schema.
-- Run this once in the Supabase SQL editor for a new project.
-- It is safe to run again: tables, policies, and seed rows are created only if missing.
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

insert into public.artist_bio (portrait_url, bio_text, style_text, background_notes)
select
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1400&q=80',
  $bio$Bobo Raghuvir paints from rooms, coastlines, and the long pauses between them. The pictures are built slowly, in oil, and then opened back up until weather, architecture, and memory sit in the same plane.$bio$,
  $style$Oil and mixed media, laid in thin veils and then interrupted by graphite, dry brush, and the occasional hard edge. Color stays close to bone, tide, ochre, and night blue.$style$,
  $notes$Raghuvir studied painting and later worked in conservation studios, which still shows in the way a surface is repaired rather than covered. Drawings in the margins often become the structure of a finished canvas. Work is released in series, each group held until it feels complete.$notes$
where not exists (select 1 from public.artist_bio);

insert into public.series (title, slug, cover_image_url)
select 'Still Water', 'still-water', 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1600&q=80'
where not exists (select 1 from public.series where slug = 'still-water');

insert into public.series (title, slug, cover_image_url)
select 'Threshold', 'threshold', 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1600&q=80'
where not exists (select 1 from public.series where slug = 'threshold');

insert into public.series (title, slug, cover_image_url)
select 'Field Notes', 'field-notes', 'https://images.unsplash.com/photo-1577720643272-265f09367456?auto=format&fit=crop&w=1600&q=80'
where not exists (select 1 from public.series where slug = 'field-notes');

-- Homepage featured series.
-- Existing projects that already ran this file can run this block on its own.
-- Until the table exists, the homepage keeps showing the first series.
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  featured_series_id uuid references public.series (id) on delete set null
);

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

insert into public.site_settings (id, featured_series_id)
select 1, null
where not exists (select 1 from public.site_settings);

insert into public.artworks (series_id, title, medium, size, price, image_url)
select s.id, v.title, v.medium, v.size, v.price, v.image_url
from (
  values
    ('still-water', 'Low Tide', 'Oil on Canvas', '36 x 48 in', '$4,200', 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1600&q=80'),
    ('still-water', 'Harbor Glass', 'Oil on Linen', '30 x 40 in', '$3,600', 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1600&q=80'),
    ('still-water', 'After Rain', 'Oil on Canvas', '24 x 30 in', '$2,400', 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1600&q=80'),
    ('threshold', 'Door at Dusk', 'Mixed Media on Panel', '40 x 40 in', '$3,800', 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1600&q=80'),
    ('threshold', 'Second Room', 'Oil and Graphite on Canvas', '36 x 36 in', '$3,200', 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1600&q=80'),
    ('threshold', 'Passage', 'Acrylic on Canvas', '48 x 60 in', '$5,500', 'https://images.unsplash.com/photo-1515405295579-ba7b45403062?auto=format&fit=crop&w=1600&q=80'),
    ('field-notes', 'Ochre Margin', 'Oil on Canvas', '20 x 24 in', '$1,800', 'https://images.unsplash.com/photo-1577720643272-265f09367456?auto=format&fit=crop&w=1600&q=80'),
    ('field-notes', 'Winter Grid', 'Oil on Linen', '28 x 22 in', '$2,200', 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1600&q=80'),
    ('field-notes', 'Unmarked Acre', 'Mixed Media on Paper', '18 x 24 in', '$1,400', 'https://images.unsplash.com/photo-1579965342575-16428a7c8881?auto=format&fit=crop&w=1600&q=80')
) as v(slug, title, medium, size, price, image_url)
join public.series s on s.slug = v.slug
where not exists (
  select 1 from public.artworks a
  where a.series_id = s.id and a.title = v.title
);
