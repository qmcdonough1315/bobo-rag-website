import { DataError, EmptyState } from "@/components/data-state";
import { PortfolioSkeleton } from "@/components/skeletons";
import { SeriesGrid } from "@/components/series-grid";
import { getSeriesList } from "@/lib/content";
import { seedSeries } from "@/lib/seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Portfolio",
};

export default function PortfolioPage() {
  if (!isSupabaseConfigured()) {
    return <PortfolioView />;
  }

  return (
    <Suspense fallback={<PortfolioSkeleton />}>
      <PortfolioLive />
    </Suspense>
  );
}

function PortfolioView() {
  return (
    <div className="px-6 py-6 md:px-12 md:py-8">
      <h1 className="font-display text-4xl md:text-5xl">Portfolio</h1>
      <SeriesGrid series={seedSeries} />
    </div>
  );
}

async function PortfolioLive() {
  const result = await getSeriesList();
  if (!result.ok) return <DataError message={result.error} />;
  if (result.data.length === 0) {
    return (
      <EmptyState
        title="Portfolio"
        body="No series have been published yet."
      />
    );
  }

  return (
    <div className="px-6 py-6 md:px-12 md:py-8">
      <h1 className="font-display text-4xl md:text-5xl">Portfolio</h1>
      <SeriesGrid series={result.data} />
    </div>
  );
}
