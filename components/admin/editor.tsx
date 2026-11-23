"use client";

import { createSeries, deleteArtwork, saveArtwork, setFeaturedSeries, updateArtist, updateSeries } from "@/app/admin/actions";
import { ImagePicker } from "@/components/admin/image-picker";
import { GalleryImage } from "@/components/gallery-image";
import { slugify } from "@/lib/format";
import type { AdminArtwork, Artist, Series } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function Editor({
  artist,
  series,
  artworks,
  featuredSeriesId,
}: {
  artist: Artist | null;
  series: Series[];
  artworks: AdminArtwork[];
  featuredSeriesId: string | null;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-16 px-6 py-12">
      <ArtistForm artist={artist} />
      <HomepageForm series={series} featuredSeriesId={featuredSeriesId} />
      <SeriesForm />
      <SeriesList series={series} />
      <ArtworkForm series={series} />
      <ArtworkList artworks={artworks} series={series} />
    </div>
  );
}

function ArtistForm({ artist }: { artist: Artist | null }) {
  const router = useRouter();
  const [portraitUrl, setPortraitUrl] = useState(artist?.portraitUrl ?? "");
  const [biography, setBiography] = useState(artist?.biography ?? "");
  const [artStyle, setArtStyle] = useState(artist?.artStyle ?? "");
  const [backgroundNotes, setBackgroundNotes] = useState(artist?.backgroundNotes ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const showNotes = artist?.hasBackgroundNotes ?? true;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    const result = await updateArtist({
      id: artist?.id ?? null,
      portraitUrl,
      biography,
      artStyle,
      backgroundNotes,
      hasBackgroundNotes: showNotes,
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Biography saved.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <h2 className="font-display text-3xl">Artist</h2>
      <ImagePicker label="Portrait" value={portraitUrl} onChange={setPortraitUrl} />
      <Field label="Biography" value={biography} onChange={setBiography} multiline />
      <Field label="Art style" value={artStyle} onChange={setArtStyle} multiline />
      {showNotes ? (
        <Field label="Background notes" value={backgroundNotes} onChange={setBackgroundNotes} multiline />
      ) : null}
      <FormStatus pending={pending} message={message} error={error} label="Save biography" />
    </form>
  );
}

function HomepageForm({
  series,
  featuredSeriesId,
}: {
  series: Series[];
  featuredSeriesId: string | null;
}) {
  const router = useRouter();
  const savedId = series.some((item) => item.id === featuredSeriesId) ? featuredSeriesId : "";
  const [seriesId, setSeriesId] = useState(savedId ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const chosen = series.find((item) => item.id === seriesId) ?? null;
  const fallback = series[0] ?? null;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    const result = await setFeaturedSeries({ seriesId: seriesId || null });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Homepage series saved.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6 border-t border-foreground/10 pt-12">
      <h2 className="font-display text-3xl">Homepage</h2>
      {series.length === 0 ? (
        <p className="text-sm text-muted">Add a series before choosing one for the homepage.</p>
      ) : (
        <>
          <label className="text-sm" htmlFor="featured-series">
            Featured series
            <select
              id="featured-series"
              value={seriesId}
              onChange={(event) => setSeriesId(event.target.value)}
              className="mt-2 w-full border-b border-foreground/20 bg-transparent py-2 outline-none"
            >
              <option value="">First series</option>
              {series.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-muted">
            {chosen
              ? `The homepage shows ${chosen.title} and links to /portfolio/${chosen.slug}.`
              : fallback
                ? `The homepage shows ${fallback.title}, the first series, until you choose another.`
                : null}
          </p>
          <FormStatus pending={pending} message={message} error={error} label="Save homepage" />
        </>
      )}
    </form>
  );
}

function SeriesForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [coverUrl, setCoverUrl] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    const result = await createSeries({ title, slug, coverUrl });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTitle("");
    setSlug("");
    setSlugEdited(false);
    setCoverUrl("");
    setMessage("Series added.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6 border-t border-foreground/10 pt-12">
      <h2 className="font-display text-3xl">Add a series</h2>
      <Field
        label="Title"
        value={title}
        onChange={(value) => {
          setTitle(value);
          if (!slugEdited) setSlug(slugify(value));
        }}
      />
      <Field
        label="Slug"
        value={slug}
        onChange={(value) => {
          setSlugEdited(true);
          setSlug(slugify(value));
        }}
      />
      <ImagePicker label="Cover image" value={coverUrl} onChange={setCoverUrl} />
      <FormStatus pending={pending} message={message} error={error} label="Add series" />
    </form>
  );
}

function SeriesList({ series }: { series: Series[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section className="border-t border-foreground/10 pt-12">
      <h2 className="font-display text-3xl">Series</h2>
      {series.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No series yet.</p>
      ) : (
        <ul className="mt-8 flex flex-col gap-8">
          {series.map((item) => (
            <li key={item.id} className="border-b border-foreground/10 pb-8">
              {editingId === item.id ? (
                <EditSeries item={item} onDone={() => setEditingId(null)} />
              ) : (
                <SeriesRow item={item} onEdit={() => setEditingId(item.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SeriesRow({ item, onEdit }: { item: Series; onEdit: () => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
      {item.coverUrl ? (
        <div className="relative h-28 w-full sm:w-28">
          <GalleryImage src={item.coverUrl} alt="" sizes="112px" className="object-cover" />
        </div>
      ) : (
        <div className="h-28 bg-foreground/5" />
      )}
      <div>
        <h3 className="font-display text-2xl">{item.title}</h3>
        <p className="mt-1 text-sm text-muted">/portfolio/{item.slug}</p>
        <button type="button" className="mt-4 text-sm underline underline-offset-4" onClick={onEdit}>
          Edit
        </button>
      </div>
    </div>
  );
}

function EditSeries({ item, onDone }: { item: Series; onDone: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState(item.title);
  const [coverUrl, setCoverUrl] = useState(item.coverUrl);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const result = await updateSeries({
      id: item.id,
      title,
      coverUrl,
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
    onDone();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <Field label="Series title" value={title} onChange={setTitle} />
      <p className="text-sm text-muted">Address stays /portfolio/{item.slug}</p>
      <ImagePicker label="Cover photo" value={coverUrl} onChange={setCoverUrl} />
      {error ? (
        <p role="alert" className="text-sm text-muted">
          {error}
        </p>
      ) : null}
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="border border-foreground px-4 py-2 text-sm disabled:opacity-50">
          {pending ? "Saving" : "Save series"}
        </button>
        <button type="button" className="px-4 py-2 text-sm" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ArtworkForm({ series }: { series: Series[] }) {
  const router = useRouter();
  const [seriesId, setSeriesId] = useState(series[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [medium, setMedium] = useState("");
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    const result = await saveArtwork({ seriesId, title, medium, size, price, imageUrl });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTitle("");
    setMedium("");
    setSize("");
    setPrice("");
    setImageUrl("");
    setMessage("Artwork added.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6 border-t border-foreground/10 pt-12">
      <h2 className="font-display text-3xl">Add an artwork</h2>
      {series.length === 0 ? (
        <p className="text-sm text-muted">Add a series before adding a work.</p>
      ) : (
        <SeriesSelect series={series} value={seriesId} onChange={setSeriesId} />
      )}
      <Field label="Title" value={title} onChange={setTitle} />
      <Field label="Medium" value={medium} onChange={setMedium} />
      <Field label="Size" value={size} onChange={setSize} />
      <Field label="Price" value={price} onChange={setPrice} />
      <ImagePicker label="Artwork image" value={imageUrl} onChange={setImageUrl} />
      <FormStatus pending={pending} message={message} error={error} label="Add artwork" />
    </form>
  );
}

function ArtworkList({
  artworks,
  series,
}: {
  artworks: AdminArtwork[];
  series: Series[];
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section className="border-t border-foreground/10 pt-12">
      <h2 className="font-display text-3xl">Works</h2>
      {artworks.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No artworks yet.</p>
      ) : (
        <ul className="mt-8 flex flex-col gap-8">
          {artworks.map((artwork) => (
            <li key={artwork.id} className="border-b border-foreground/10 pb-8">
              {editingId === artwork.id ? (
                <EditArtwork
                  artwork={artwork}
                  series={series}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <ArtworkRow artwork={artwork} onEdit={() => setEditingId(artwork.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ArtworkRow({ artwork, onEdit }: { artwork: AdminArtwork; onEdit: () => void }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onDelete() {
    setPending(true);
    setError(null);
    const result = await deleteArtwork(artwork.id);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
      {artwork.imageUrl ? (
        <div className="relative h-28 w-full sm:w-28">
          <GalleryImage src={artwork.imageUrl} alt="" sizes="112px" className="object-cover" />
        </div>
      ) : (
        <div className="h-28 bg-foreground/5" />
      )}
      <div>
        <h3 className="font-display text-2xl">{artwork.title}</h3>
        <p className="mt-1 text-sm text-muted">
          {artwork.seriesTitle} · {artwork.medium} · {artwork.size} · {artwork.price}
        </p>
        <div className="mt-4 flex gap-4 text-sm">
          <button type="button" className="underline underline-offset-4" onClick={onEdit}>
            Edit
          </button>
          {confirming ? (
            <>
              <button type="button" className="underline underline-offset-4" disabled={pending} onClick={() => void onDelete()}>
                {pending ? "Deleting" : "Confirm delete"}
              </button>
              <button type="button" className="underline underline-offset-4" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button type="button" className="underline underline-offset-4" onClick={() => setConfirming(true)}>
              Delete
            </button>
          )}
        </div>
        {error ? <p className="mt-3 text-sm text-muted">{error}</p> : null}
      </div>
    </div>
  );
}

function EditArtwork({
  artwork,
  series,
  onDone,
}: {
  artwork: AdminArtwork;
  series: Series[];
  onDone: () => void;
}) {
  const router = useRouter();
  const [seriesId, setSeriesId] = useState(artwork.seriesId);
  const [title, setTitle] = useState(artwork.title);
  const [medium, setMedium] = useState(artwork.medium);
  const [size, setSize] = useState(artwork.size);
  const [price, setPrice] = useState(artwork.price);
  const [imageUrl, setImageUrl] = useState(artwork.imageUrl);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const result = await saveArtwork({
      id: artwork.id,
      seriesId,
      title,
      medium,
      size,
      price,
      imageUrl,
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
    onDone();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <SeriesSelect series={series} value={seriesId} onChange={setSeriesId} />
      <Field label="Title" value={title} onChange={setTitle} />
      <Field label="Medium" value={medium} onChange={setMedium} />
      <Field label="Size" value={size} onChange={setSize} />
      <Field label="Price" value={price} onChange={setPrice} />
      <ImagePicker label="Artwork image" value={imageUrl} onChange={setImageUrl} />
      {error ? <p className="text-sm text-muted">{error}</p> : null}
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="border border-foreground px-4 py-2 text-sm disabled:opacity-50">
          {pending ? "Saving" : "Save artwork"}
        </button>
        <button type="button" className="px-4 py-2 text-sm" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function SeriesSelect({
  series,
  value,
  onChange,
}: {
  series: Series[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-sm">
      Series
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border-b border-foreground/20 bg-transparent py-2 outline-none"
      >
        {series.map((item) => (
          <option key={item.id} value={item.id}>
            {item.title}
          </option>
        ))}
      </select>
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const className = "mt-2 w-full border-b border-foreground/20 bg-transparent py-2 outline-none focus:border-foreground";
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      {multiline ? (
        <textarea id={id} value={value} rows={5} onChange={(event) => onChange(event.target.value)} className={className} />
      ) : (
        <input id={id} value={value} onChange={(event) => onChange(event.target.value)} className={className} />
      )}
    </label>
  );
}

function FormStatus({
  pending,
  message,
  error,
  label,
}: {
  pending: boolean;
  message: string | null;
  error: string | null;
  label: string;
}) {
  return (
    <div>
      {error ? (
        <p role="alert" className="mb-4 text-sm text-muted">
          {error}
        </p>
      ) : null}
      {message ? <p className="mb-4 text-sm text-muted">{message}</p> : null}
      <button type="submit" disabled={pending} className="border border-foreground px-4 py-2 text-sm disabled:opacity-50">
        {pending ? "Saving" : label}
      </button>
    </div>
  );
}
