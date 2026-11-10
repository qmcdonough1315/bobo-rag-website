import { AboutView } from "@/components/about-view";
import { DataError, EmptyState } from "@/components/data-state";
import { AboutSkeleton } from "@/components/skeletons";
import { getArtist } from "@/lib/content";
import { seedArtist } from "@/lib/seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "About the Artist",
};

export default function AboutPage() {
  if (!isSupabaseConfigured()) {
    return <AboutView artist={seedArtist} />;
  }

  return (
    <Suspense fallback={<AboutSkeleton />}>
      <AboutLive />
    </Suspense>
  );
}

async function AboutLive() {
  const result = await getArtist();
  if (!result.ok) return <DataError message={result.error} />;
  if (!result.data || (!result.data.biography && !result.data.artStyle)) {
    return (
      <EmptyState
        title="The biography has not been published yet."
        body="An editor can add the portrait, biography, and art style from the studio."
      />
    );
  }
  return <AboutView artist={result.data} />;
}
