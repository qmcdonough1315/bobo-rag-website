import { GalleryImage } from "@/components/gallery-image";
import { HomeSkeleton } from "@/components/skeletons";
import { getArtist, getFeaturedSeriesId, getSeriesList } from "@/lib/content";
import { firstSentence, pickFeaturedSeries } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { seedArtist, seedSeries } from "@/lib/seed";
import type { Artist, Series } from "@/lib/types";
import Link from "next/link";
import { Suspense } from "react";

export default function HomePage() {
  if (!isSupabaseConfigured()) {
    return <HomeView artist={seedArtist} featured={pickFeaturedSeries(seedSeries, null)} error={null} />;
  }

  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeLive />
    </Suspense>
  );
}

async function HomeLive() {
  const [artistResult, seriesResult, featuredResult] = await Promise.all([
    getArtist(),
    getSeriesList(),
    getFeaturedSeriesId(),
  ]);
  const error = !artistResult.ok
    ? artistResult.error
    : !seriesResult.ok
      ? seriesResult.error
      : !featuredResult.ok
        ? featuredResult.error
        : null;
  const series = seriesResult.ok ? seriesResult.data : [];
  const featured = pickFeaturedSeries(series, featuredResult.ok ? featuredResult.data : null);

  return (
    <HomeView
      artist={artistResult.ok ? artistResult.data : null}
      featured={featured}
      error={error}
    />
  );
}

function HomeView({
  artist,
  featured,
  error,
}: {
  artist: Artist | null;
  featured: Series | null;
  error: string | null;
}) {
  const line = artist?.artStyle
    ? firstSentence(artist.artStyle)
    : "Paintings and works on paper.";

  return (
    <div
      className={`grid flex-1 items-end gap-16 px-6 pb-16 pt-4 md:px-12 md:pb-24 ${
        featured ? "md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.9fr)]" : ""
      }`}
    >
      <div>
        <p className="max-w-[16ch] font-display text-4xl leading-[1.12] md:text-6xl md:leading-[1.08]">
          {line}
        </p>
        <div className="mt-12 flex flex-col items-start gap-4">
          <Link
            href="/about"
            className="underline decoration-transparent underline-offset-4 hover:decoration-foreground/40"
          >
            About the Artist
          </Link>
          <Link
            href="/portfolio"
            className="underline decoration-transparent underline-offset-4 hover:decoration-foreground/40"
          >
            Portfolio
          </Link>
        </div>
        {error ? <p className="mt-8 max-w-md text-sm text-muted">{error}</p> : null}
      </div>
      {featured?.coverUrl ? (
        <Link href={`/portfolio/${featured.slug}`} className="block">
          <div className="relative aspect-[4/5] max-h-[72vh] overflow-hidden bg-foreground/5">
            <GalleryImage
              src={featured.coverUrl}
              alt=""
              sizes="(min-width: 768px) 42vw, 100vw"
              priority
              className="object-cover"
            />
          </div>
          <p className="mt-3 text-sm text-muted">{featured.title}</p>
        </Link>
      ) : null}
    </div>
  );
}
