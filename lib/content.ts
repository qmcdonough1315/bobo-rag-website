import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { seedArtist, seedArtworks, seedSeries } from "@/lib/seed";
import type {
  AdminArtwork,
  Artist,
  Artwork,
  LoadFailure,
  LoadResult,
  Series,
} from "@/lib/types";

type ArtistRow = {
  id: string;
  portrait_url: string | null;
  bio_text: string | null;
  style_text: string | null;
  background_notes?: string | null;
};

type SeriesRow = {
  id: string;
  title: string | null;
  slug: string | null;
  cover_image_url: string | null;
  artworks?: { count: number }[] | { count: number } | null;
};

type ArtworkRow = {
  id: string;
  series_id: string;
  title: string | null;
  medium: string | null;
  size: string | null;
  price: string | number | null;
  image_url: string | null;
};

type ArtworkAdminRow = ArtworkRow & {
  series: { title: string | null; slug: string | null } | { title: string | null; slug: string | null }[] | null;
};

function isNetworkFailure(error: unknown) {
  if (!error) return false;
  const text =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : String(error);
  return /fetch failed|Failed to fetch|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|network/i.test(
    text,
  );
}

function message(error: { message: string } | null, fallback: string) {
  if (isNetworkFailure(error)) {
    return "Could not reach Supabase. Check that the project is running (not paused) and that NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set correctly on Vercel.";
  }
  return error?.message || fallback;
}

function caught(error: unknown, fallback: string): LoadFailure {
  if (isNetworkFailure(error)) {
    return {
      ok: false,
      error:
        "Could not reach Supabase. Check that the project is running (not paused) and that NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set correctly on Vercel.",
    };
  }
  if (error instanceof Error && error.message) {
    return { ok: false, error: error.message };
  }
  return { ok: false, error: fallback };
}

function missingNotesColumn(error: { message: string; code?: string } | null) {
  if (!error) return false;
  return (
    error.code === "42703" ||
    /background_notes/i.test(error.message)
  );
}

function missingSiteSettings(error: { message: string; code?: string } | null) {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    (/site_settings/i.test(error.message) &&
      /does not exist|schema cache|could not find/i.test(error.message))
  );
}

function readCount(value: SeriesRow["artworks"]) {
  if (Array.isArray(value)) return value[0]?.count ?? 0;
  if (value && typeof value === "object" && "count" in value) {
    return Number(value.count) || 0;
  }
  return 0;
}

function mapArtist(row: ArtistRow, hasBackgroundNotes: boolean): Artist {
  return {
    id: row.id,
    portraitUrl: row.portrait_url?.trim() ?? "",
    biography: row.bio_text?.trim() ?? "",
    artStyle: row.style_text?.trim() ?? "",
    backgroundNotes: hasBackgroundNotes ? row.background_notes?.trim() ?? "" : "",
    hasBackgroundNotes,
  };
}

function mapSeries(row: SeriesRow): Series | null {
  if (!row.slug || !row.title) return null;
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    coverUrl: row.cover_image_url?.trim() ?? "",
    artworkCount: readCount(row.artworks),
  };
}

function mapArtwork(row: ArtworkRow): Artwork {
  return {
    id: row.id,
    seriesId: row.series_id,
    title: row.title?.trim() ?? "Untitled",
    medium: row.medium?.trim() ?? "",
    size: row.size?.trim() ?? "",
    price: row.price === null || row.price === undefined ? "" : String(row.price),
    imageUrl: row.image_url?.trim() ?? "",
  };
}

export async function getArtist(): Promise<LoadResult<Artist | null>> {
  if (!isSupabaseConfigured()) {
    return { ok: true, source: "seed", data: seedArtist };
  }

  try {
    const supabase = await createClient();
    const withNotes = await supabase
      .from("artist_bio")
      .select("id, portrait_url, bio_text, style_text, background_notes")
      .limit(1)
      .maybeSingle();

    if (missingNotesColumn(withNotes.error)) {
      const withoutNotes = await supabase
        .from("artist_bio")
        .select("id, portrait_url, bio_text, style_text")
        .limit(1)
        .maybeSingle();

      if (withoutNotes.error) {
        return { ok: false, error: message(withoutNotes.error, "The artist biography could not be loaded.") };
      }

      return {
        ok: true,
        source: "supabase",
        data: withoutNotes.data ? mapArtist(withoutNotes.data, false) : null,
      };
    }

    if (withNotes.error) {
      return { ok: false, error: message(withNotes.error, "The artist biography could not be loaded.") };
    }

    return {
      ok: true,
      source: "supabase",
      data: withNotes.data ? mapArtist(withNotes.data, true) : null,
    };
  } catch (error) {
    return caught(error, "The artist biography could not be loaded.");
  }
}

export async function getSeriesList(): Promise<LoadResult<Series[]>> {
  if (!isSupabaseConfigured()) {
    return { ok: true, source: "seed", data: seedSeries };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("series")
      .select("id, title, slug, cover_image_url, artworks(count)")
      .order("created_at", { ascending: true });

    if (error) {
      return { ok: false, error: message(error, "The portfolio could not be loaded.") };
    }

    return {
      ok: true,
      source: "supabase",
      data: (data ?? [])
        .map((row) => mapSeries(row))
        .filter((row): row is Series => row !== null),
    };
  } catch (error) {
    return caught(error, "The portfolio could not be loaded.");
  }
}

export async function getFeaturedSeriesId(): Promise<LoadResult<string | null>> {
  if (!isSupabaseConfigured()) {
    return { ok: true, source: "seed", data: null };
  }

  try {
    const supabase = await createClient();
    const result = await supabase
      .from("site_settings")
      .select("featured_series_id")
      .eq("id", 1)
      .maybeSingle();

    if (result.error) {
      if (missingSiteSettings(result.error)) {
        return { ok: true, source: "supabase", data: null };
      }
      return { ok: false, error: message(result.error, "The homepage series could not be loaded.") };
    }

    return {
      ok: true,
      source: "supabase",
      data: result.data?.featured_series_id ?? null,
    };
  } catch (error) {
    return caught(error, "The homepage series could not be loaded.");
  }
}

export async function getSeriesDetail(
  slug: string,
): Promise<LoadResult<{ series: Series; artworks: Artwork[] } | null>> {
  if (!isSupabaseConfigured()) {
    const series = seedSeries.find((item) => item.slug === slug);
    if (!series) return { ok: true, source: "seed", data: null };
    return {
      ok: true,
      source: "seed",
      data: {
        series,
        artworks: seedArtworks.filter((item) => item.seriesId === series.id),
      },
    };
  }

  try {
    const supabase = await createClient();
    const seriesResult = await supabase
      .from("series")
      .select("id, title, slug, cover_image_url")
      .eq("slug", slug)
      .maybeSingle();

    if (seriesResult.error) {
      return { ok: false, error: message(seriesResult.error, "This series could not be loaded.") };
    }

    if (!seriesResult.data) {
      return { ok: true, source: "supabase", data: null };
    }

    const series = mapSeries({ ...seriesResult.data, artworks: null });
    if (!series) return { ok: true, source: "supabase", data: null };

    const artworksResult = await supabase
      .from("artworks")
      .select("id, series_id, title, medium, size, price, image_url")
      .eq("series_id", series.id)
      .order("created_at", { ascending: true });

    if (artworksResult.error) {
      return {
        ok: false,
        error: message(artworksResult.error, "The works in this series could not be loaded."),
      };
    }

    const artworks = (artworksResult.data ?? []).map((row) => mapArtwork(row));
    return {
      ok: true,
      source: "supabase",
      data: { series: { ...series, artworkCount: artworks.length }, artworks },
    };
  } catch (error) {
    return caught(error, "This series could not be loaded.");
  }
}

export async function getAdminContent(): Promise<
  LoadResult<{
    artist: Artist | null;
    series: Series[];
    artworks: AdminArtwork[];
    featuredSeriesId: string | null;
  }>
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: "Supabase is not configured.",
    };
  }

  const [artistResult, seriesResult, featuredResult] = await Promise.all([
    getArtist(),
    getSeriesList(),
    getFeaturedSeriesId(),
  ]);
  if (!artistResult.ok) return artistResult;
  if (!seriesResult.ok) return seriesResult;
  if (!featuredResult.ok) return featuredResult;

  try {
    const supabase = await createClient();
    const artworksResult = await supabase
      .from("artworks")
      .select("id, series_id, title, medium, size, price, image_url, series(title, slug)")
      .order("created_at", { ascending: true });

    if (artworksResult.error) {
      return { ok: false, error: message(artworksResult.error, "The artworks could not be loaded.") };
    }

    const artworks = ((artworksResult.data ?? []) as ArtworkAdminRow[]).map((row) => {
      const series = Array.isArray(row.series) ? row.series[0] : row.series;
      const artwork = mapArtwork(row);
      return {
        ...artwork,
        seriesTitle: series?.title ?? "Series",
        seriesSlug: series?.slug ?? "",
      };
    });

    return {
      ok: true,
      source: "supabase",
      data: {
        artist: artistResult.data,
        series: seriesResult.data,
        artworks,
        featuredSeriesId: featuredResult.data,
      },
    };
  } catch (error) {
    return caught(error, "The artworks could not be loaded.");
  }
}
