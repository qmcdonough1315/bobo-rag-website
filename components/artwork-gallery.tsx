"use client";

import { GalleryImage } from "@/components/gallery-image";
import { formatPrice } from "@/lib/format";
import type { Artwork } from "@/lib/types";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export function ArtworkGallery({ artworks }: { artworks: Artwork[] }) {
  const [active, setActive] = useState<Artwork | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    return () => setActive(null);
  }, []);

  function open(artwork: Artwork, current: HTMLElement) {
    opener.current = current;
    setActive(artwork);
  }

  function close() {
    setActive(null);
    opener.current?.focus();
  }

  if (artworks.length === 0) {
    return (
      <p className="text-muted">No works in this series yet.</p>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {artworks.map((artwork) => (
          <li key={artwork.id}>
            <figure>
              <button
                type="button"
                className="block w-full cursor-zoom-in text-left"
                onClick={(event) => open(artwork, event.currentTarget)}
                aria-label={`View ${artwork.title}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-foreground/5">
                  {artwork.imageUrl ? (
                    <GalleryImage
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              </button>
              <figcaption className="mt-4">
                <h2 className="font-display text-2xl">{artwork.title}</h2>
                {artwork.medium ? <p className="mt-2 text-sm text-muted">{artwork.medium}</p> : null}
                {artwork.size ? <p className="text-sm text-muted">{artwork.size}</p> : null}
                <p className="mt-3 text-sm">{formatPrice(artwork.price)}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Lightbox artwork={active} onClose={close} />
    </>
  );
}

function Lightbox({
  artwork,
  onClose,
}: {
  artwork: Artwork | null;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!artwork) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [artwork, onClose]);

  return (
    <AnimatePresence>
      {artwork ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1a1a]/92 p-4 md:p-10"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.25 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="flex max-h-full w-full max-w-5xl flex-col gap-6 md:flex-row md:items-center">
            <div className="relative h-[62vh] w-full md:h-[78vh] md:flex-1">
              {artwork.imageUrl ? (
                <GalleryImage
                  src={artwork.imageUrl}
                  alt={artwork.title}
                  sizes="100vw"
                  priority
                  className="object-contain"
                />
              ) : null}
            </div>
            <div className="text-[#fafafa] md:w-56">
              <h2 id={titleId} className="font-display text-3xl">
                {artwork.title}
              </h2>
              {artwork.medium ? <p className="mt-4 text-sm text-white/75">{artwork.medium}</p> : null}
              {artwork.size ? <p className="text-sm text-white/75">{artwork.size}</p> : null}
              <p className="mt-4 text-sm">{formatPrice(artwork.price)}</p>
              <button
                ref={closeRef}
                type="button"
                className="mt-8 text-sm underline decoration-white/40 underline-offset-4"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
