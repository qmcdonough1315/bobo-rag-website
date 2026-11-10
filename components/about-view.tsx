"use client";

import { GalleryImage } from "@/components/gallery-image";
import type { Artist } from "@/lib/types";
import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export function AboutView({ artist }: { artist: Artist }) {
  const reduce = useReducedMotion();

  return (
    <div className="grid md:grid-cols-2">
      <motion.div
        className="p-6 md:p-10 lg:p-14"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.7, ease }}
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-foreground/5 md:aspect-auto md:min-h-[78vh]">
          {artist.portraitUrl ? (
            <GalleryImage
              src={artist.portraitUrl}
              alt="Portrait of Bobo Raghuvir"
              sizes="(min-width: 768px) 50vw, 100vw"
              priority
              className="object-cover"
            />
          ) : (
            <div className="flex min-h-64 items-center justify-center text-sm text-muted">
              Portrait
            </div>
          )}
        </div>
      </motion.div>
      <motion.div
        className="flex flex-col justify-center gap-12 px-6 py-12 md:px-12 md:py-16 lg:px-20"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: reduce ? 0 : 0.12,
              delayChildren: reduce ? 0 : 0.05,
            },
          },
        }}
      >
        {artist.biography ? <TextBlock label="Biography" text={artist.biography} reduce={!!reduce} /> : null}
        {artist.artStyle ? <TextBlock label="Art style" text={artist.artStyle} reduce={!!reduce} /> : null}
        {artist.backgroundNotes ? (
          <TextBlock label="Background" text={artist.backgroundNotes} reduce={!!reduce} />
        ) : null}
      </motion.div>
    </div>
  );
}

function TextBlock({
  label,
  text,
  reduce,
}: {
  label: string;
  text: string;
  reduce: boolean;
}) {
  return (
    <motion.section
      variants={{
        hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: reduce ? 0 : 0.6, ease },
        },
      }}
    >
      <h2 className="text-xs uppercase tracking-[0.18em] text-muted">{label}</h2>
      <p className="mt-4 max-w-xl text-base leading-relaxed md:text-lg">{text}</p>
    </motion.section>
  );
}
