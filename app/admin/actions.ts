"use server";

import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/format";
import type { ActionResult } from "@/lib/types";
import { revalidatePath } from "next/cache";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function requireEditor() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error && !/session missing|not authenticated/i.test(error.message)) {
    return { supabase, error: error.message };
  }
  if (!data.user) {
    return { supabase, error: "Sign in to change the site." };
  }
  return { supabase, error: null };
}

function refreshSite() {
  revalidatePath("/", "layout");
}

export async function syncSession(accessToken: string, refreshToken: string): Promise<ActionResult> {
  if (!accessToken || !refreshToken) {
    return { ok: false, error: "Missing session." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signOut(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updateArtist(input: {
  id: string | null;
  portraitUrl: string;
  biography: string;
  artStyle: string;
  backgroundNotes: string;
  hasBackgroundNotes: boolean;
}): Promise<ActionResult> {
  const { supabase, error } = await requireEditor();
  if (error) return { ok: false, error };

  const biography = input.biography.trim();
  const artStyle = input.artStyle.trim();
  if (!biography || !artStyle) {
    return { ok: false, error: "Biography and art style are required." };
  }

  const row: Record<string, string> = {
    portrait_url: input.portraitUrl.trim(),
    bio_text: biography,
    style_text: artStyle,
    updated_at: new Date().toISOString(),
  };
  if (input.hasBackgroundNotes) {
    row.background_notes = input.backgroundNotes.trim();
  }

  const result = input.id
    ? await supabase.from("artist_bio").update(row).eq("id", input.id)
    : await supabase.from("artist_bio").insert(row);

  if (result.error) return { ok: false, error: result.error.message };
  refreshSite();
  return { ok: true };
}

export async function createSeries(input: {
  title: string;
  slug: string;
  coverUrl: string;
}): Promise<ActionResult> {
  const { supabase, error } = await requireEditor();
  if (error) return { ok: false, error };

  const title = input.title.trim();
  const slug = slugify(input.slug || input.title);
  const coverUrl = input.coverUrl.trim();
  if (!title || !slug || !coverUrl) {
    return { ok: false, error: "Title, slug, and cover image are required." };
  }
  if (!slugPattern.test(slug)) {
    return { ok: false, error: "Use a slug made of lowercase letters, numbers, and hyphens." };
  }

  const { error: insertError } = await supabase.from("series").insert({
    title,
    slug,
    cover_image_url: coverUrl,
  });
  if (insertError) {
    if (insertError.code === "23505") {
      return { ok: false, error: "A series with this address already exists." };
    }
    return { ok: false, error: insertError.message };
  }
  refreshSite();
  return { ok: true };
}

export async function updateSeries(input: {
  id: string;
  title: string;
  coverUrl: string;
}): Promise<ActionResult> {
  const { supabase, error } = await requireEditor();
  if (error) return { ok: false, error };

  const title = input.title.trim();
  const coverUrl = input.coverUrl.trim();
  if (!input.id || !title || !coverUrl) {
    return { ok: false, error: "Title and cover image are required." };
  }

  const existing = await supabase.from("series").select("id").eq("id", input.id).maybeSingle();
  if (existing.error) return { ok: false, error: existing.error.message };
  if (!existing.data) return { ok: false, error: "That series could not be found." };

  const { error: updateError } = await supabase
    .from("series")
    .update({
      title,
      cover_image_url: coverUrl,
    })
    .eq("id", input.id);

  if (updateError) return { ok: false, error: updateError.message };
  refreshSite();
  return { ok: true };
}

function missingSiteSettingsTable(error: { message: string; code?: string } | null) {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  return /could not find the table/i.test(error.message) && /site_settings/i.test(error.message);
}

export async function setFeaturedSeries(input: {
  seriesId: string | null;
}): Promise<ActionResult> {
  const { supabase, error } = await requireEditor();
  if (error) return { ok: false, error };

  const seriesId = input.seriesId?.trim() || null;
  if (seriesId) {
    const existing = await supabase.from("series").select("id").eq("id", seriesId).maybeSingle();
    if (existing.error) return { ok: false, error: existing.error.message };
    if (!existing.data) return { ok: false, error: "Choose a series." };
  }

  const current = await supabase.from("site_settings").select("id").eq("id", 1).maybeSingle();
  if (current.error) {
    if (missingSiteSettingsTable(current.error)) {
      return {
        ok: false,
        error: "The homepage setting is not in this project yet. Run supabase/schema.sql again, then save.",
      };
    }
    return { ok: false, error: current.error.message };
  }

  const row = { id: 1, featured_series_id: seriesId };
  const write = current.data
    ? await supabase.from("site_settings").update({ featured_series_id: seriesId }).eq("id", 1)
    : await supabase.from("site_settings").insert(row);

  if (write.error?.code === "23505") {
    const retry = await supabase.from("site_settings").update({ featured_series_id: seriesId }).eq("id", 1);
    if (retry.error) return { ok: false, error: retry.error.message };
  } else if (write.error) {
    if (missingSiteSettingsTable(write.error)) {
      return {
        ok: false,
        error: "The homepage setting is not in this project yet. Run supabase/schema.sql again, then save.",
      };
    }
    return { ok: false, error: write.error.message };
  }

  refreshSite();
  return { ok: true };
}

export async function saveArtwork(input: {
  id?: string;
  seriesId: string;
  title: string;
  medium: string;
  size: string;
  price: string;
  imageUrl: string;
}): Promise<ActionResult> {
  const { supabase, error } = await requireEditor();
  if (error) return { ok: false, error };

  const title = input.title.trim();
  const medium = input.medium.trim();
  const size = input.size.trim();
  const price = input.price.trim();
  const imageUrl = input.imageUrl.trim();
  if (!input.seriesId || !title || !medium || !size || !price || !imageUrl) {
    return { ok: false, error: "Series, title, medium, size, price, and image are required." };
  }

  const series = await supabase.from("series").select("id").eq("id", input.seriesId).maybeSingle();
  if (series.error) return { ok: false, error: series.error.message };
  if (!series.data) return { ok: false, error: "Choose a series." };

  const row = {
    series_id: input.seriesId,
    title,
    medium,
    size,
    price,
    image_url: imageUrl,
  };

  const result = input.id
    ? await supabase.from("artworks").update(row).eq("id", input.id)
    : await supabase.from("artworks").insert(row);

  if (result.error) return { ok: false, error: result.error.message };
  refreshSite();
  return { ok: true };
}

export async function deleteArtwork(id: string): Promise<ActionResult> {
  const { supabase, error } = await requireEditor();
  if (error) return { ok: false, error };
  const { error: deleteError } = await supabase.from("artworks").delete().eq("id", id);
  if (deleteError) return { ok: false, error: deleteError.message };
  refreshSite();
  return { ok: true };
}
