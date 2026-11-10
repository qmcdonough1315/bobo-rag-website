import { ArtworkGallery } from "@/components/artwork-gallery";
import { DataError } from "@/components/data-state";
import { PurchaseBanner } from "@/components/purchase-banner";
import { SeriesSkeleton } from "@/components/skeletons";
import { getSeriesDetail } from "@/lib/content";
import { workCount } from "@/lib/format";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type SeriesPageProps = {
  params: Promise<{ seriesSlug: string }>;
};

export async function generateMetadata({ params }: SeriesPageProps): Promise<Metadata> {
  const { seriesSlug } = await params;
  const result = await getSeriesDetail(seriesSlug);
  if (!result.ok || !result.data) return { title: "Portfolio" };
  return { title: result.data.series.title };
}

export default function SeriesPage({ params }: SeriesPageProps) {
  return (
    <Suspense fallback={<SeriesSkeleton />}>
      <SeriesContent params={params} />
    </Suspense>
  );
}

async function SeriesContent({ params }: SeriesPageProps) {
  const { seriesSlug } = await params;
  const result = await getSeriesDetail(seriesSlug);
  if (!result.ok) return <DataError message={result.error} />;
  if (!result.data) notFound();

  const { series, artworks } = result.data;

  return (
    <article>
      <div className="px-6 pt-4 md:px-12 md:pt-6">
        <Link href="/portfolio" className="text-sm text-muted underline-offset-4 hover:underline">
          Portfolio
        </Link>
        <h1 className="mt-6 font-display text-4xl md:text-6xl">{series.title}</h1>
        <p className="mt-3 text-sm text-muted">{workCount(series.artworkCount)}</p>
      </div>
      <div className="mt-10">
        <PurchaseBanner />
      </div>
      <div className="px-6 py-12 md:px-12 md:py-16">
        <ArtworkGallery artworks={artworks} />
      </div>
    </article>
  );
}
