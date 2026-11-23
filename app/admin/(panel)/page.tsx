import { Editor } from "@/components/admin/editor";
import { DataError } from "@/components/data-state";
import { AdminSkeleton } from "@/components/skeletons";
import { getAdminContent } from "@/lib/content";
import { Suspense } from "react";

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  const result = await getAdminContent();
  if (!result.ok) return <DataError message={result.error} />;
  return (
    <Editor
      artist={result.data.artist}
      series={result.data.series}
      artworks={result.data.artworks}
      featuredSeriesId={result.data.featuredSeriesId}
    />
  );
}
