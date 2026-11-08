export type Artist = {
  id: string | null;
  portraitUrl: string;
  biography: string;
  artStyle: string;
  backgroundNotes: string;
  hasBackgroundNotes: boolean;
};

export type Series = {
  id: string;
  title: string;
  slug: string;
  coverUrl: string;
  artworkCount: number;
};

export type Artwork = {
  id: string;
  seriesId: string;
  title: string;
  medium: string;
  size: string;
  price: string;
  imageUrl: string;
};

export type AdminArtwork = Artwork & {
  seriesTitle: string;
  seriesSlug: string;
};

export type LoadSuccess<T> = {
  ok: true;
  source: "supabase" | "seed";
  data: T;
};

export type LoadFailure = {
  ok: false;
  error: string;
};

export type LoadResult<T> = LoadSuccess<T> | LoadFailure;

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };
