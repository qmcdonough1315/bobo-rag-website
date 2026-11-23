# Bobo Raghuvir

Artist site for Bobo Raghuvir. Next.js App Router, TypeScript, Tailwind CSS, and Framer Motion. Content is edited in Supabase.

Public pages query Supabase when both environment variables are set. If either value is missing or blank, the site renders the local seed in `lib/seed.ts`: three series, nine works, and a portrait. A failed query shows an error on that page. It does not silently switch back to the seed.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Copy `.env.local.example` to `.env.local` if you do not already have one. Both files ship with empty placeholders. Do not commit real values.

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | To use live content and the editor | Project URL from Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | To use live content and the editor | The anon public key from the same page |

No other secrets are required. The anon key is the public client key. Row level security is what keeps writes limited to signed-in editors.

Set the same two variables in the Vercel project before deploying if the live site should read Supabase. Leave them unset and the deployment keeps showing the seed.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/schema.sql`. It creates `artist_bio`, `series`, `artworks`, and a one-row `site_settings` table, the public `artwork-media` storage bucket, read policies for the anon key, and write policies for authenticated editors. It does not insert biography, series, artwork, or homepage rows. A project that already ran an older copy of this file should run it again so `site_settings` exists. Until then, the homepage keeps showing the first series.
3. In Authentication → Providers, keep Email enabled.
4. In Authentication → Users, add the editor. Use Auto Confirm when the project is not sending email yet.
5. Put the project URL and anon key in `.env.local` and restart `npm run dev`.

Then sign in at `/admin/login`. A signed-in editor is sent to `/admin`.

The editor can update the biography, art style, background notes, and portrait; choose which series is featured on the homepage; add a series; edit an existing series title and cover (the address stays the same); and add, edit, or delete artworks. The image picker uploads to the `artwork-media` bucket and stores the public URL. `/admin` is checked again on the server, and `proxy.ts` redirects anonymous visitors to the login page. Next.js 16 uses `proxy.ts` for the file that used to be called middleware.

`background_notes` is part of this schema. If an existing table does not have that column, the About page uses biography and art style only.

## Routes

- `/` quiet landing
- `/about` portrait and biography
- `/portfolio` series grid
- `/portfolio/[seriesSlug]` works in that series, purchase note, and image lightbox
- `/admin/login` email and password
- `/admin` editor
