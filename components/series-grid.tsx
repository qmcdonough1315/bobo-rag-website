import { GalleryImage } from "@/components/gallery-image";
import { workCount } from "@/lib/format";
import type { Series } from "@/lib/types";
import Link from "next/link";

export function SeriesGrid({ series }: { series: Series[] }) {
  return (
    <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {series.map((item) => (
        <li key={item.id}>
          <Link href={`/portfolio/${item.slug}`} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden bg-foreground/5">
              {item.coverUrl ? (
                <GalleryImage
                  src={item.coverUrl}
                  alt=""
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.02]"
                />
              ) : null}
            </div>
            <h2 className="mt-4 font-display text-2xl">{item.title}</h2>
            <p className="mt-1 text-sm text-muted">{workCount(item.artworkCount)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
