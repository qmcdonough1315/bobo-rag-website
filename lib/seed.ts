import type { Artist, Artwork, Series } from "@/lib/types";

function photo(id: string, width = 1600) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const seedArtist: Artist = {
  id: null,
  portraitUrl: photo("photo-1579783900882-c0d3dad7b119", 1400),
  biography:
    "Bobo Raghuvir paints from rooms, coastlines, and the long pauses between them. The pictures are built slowly, in oil, and then opened back up until weather, architecture, and memory sit in the same plane.",
  artStyle:
    "Oil and mixed media, laid in thin veils and then interrupted by graphite, dry brush, and the occasional hard edge. Color stays close to bone, tide, ochre, and night blue.",
  backgroundNotes:
    "Raghuvir studied painting and later worked in conservation studios, which still shows in the way a surface is repaired rather than covered. Drawings in the margins often become the structure of a finished canvas. Work is released in series, each group held until it feels complete.",
  hasBackgroundNotes: true,
};

export const seedSeries: Series[] = [
  {
    id: "seed-still-water",
    title: "Still Water",
    slug: "still-water",
    coverUrl: photo("photo-1541961017774-22349e4a1262"),
    artworkCount: 3,
  },
  {
    id: "seed-threshold",
    title: "Threshold",
    slug: "threshold",
    coverUrl: photo("photo-1536924940846-227afb31e2a5"),
    artworkCount: 3,
  },
  {
    id: "seed-field-notes",
    title: "Field Notes",
    slug: "field-notes",
    coverUrl: photo("photo-1577720643272-265f09367456"),
    artworkCount: 3,
  },
];

export const seedArtworks: Artwork[] = [
  {
    id: "seed-low-tide",
    seriesId: "seed-still-water",
    title: "Low Tide",
    medium: "Oil on Canvas",
    size: "36 x 48 in",
    price: "$4,200",
    imageUrl: photo("photo-1541961017774-22349e4a1262"),
  },
  {
    id: "seed-harbor-glass",
    seriesId: "seed-still-water",
    title: "Harbor Glass",
    medium: "Oil on Linen",
    size: "30 x 40 in",
    price: "$3,600",
    imageUrl: photo("photo-1547891654-e66ed7ebb968"),
  },
  {
    id: "seed-after-rain",
    seriesId: "seed-still-water",
    title: "After Rain",
    medium: "Oil on Canvas",
    size: "24 x 30 in",
    price: "$2,400",
    imageUrl: photo("photo-1578301978693-85fa9c0320b9"),
  },
  {
    id: "seed-door-at-dusk",
    seriesId: "seed-threshold",
    title: "Door at Dusk",
    medium: "Mixed Media on Panel",
    size: "40 x 40 in",
    price: "$3,800",
    imageUrl: photo("photo-1536924940846-227afb31e2a5"),
  },
  {
    id: "seed-second-room",
    seriesId: "seed-threshold",
    title: "Second Room",
    medium: "Oil and Graphite on Canvas",
    size: "36 x 36 in",
    price: "$3,200",
    imageUrl: photo("photo-1579783902614-a3fb3927b6a5"),
  },
  {
    id: "seed-passage",
    seriesId: "seed-threshold",
    title: "Passage",
    medium: "Acrylic on Canvas",
    size: "48 x 60 in",
    price: "$5,500",
    imageUrl: photo("photo-1515405295579-ba7b45403062"),
  },
  {
    id: "seed-ochre-margin",
    seriesId: "seed-field-notes",
    title: "Ochre Margin",
    medium: "Oil on Canvas",
    size: "20 x 24 in",
    price: "$1,800",
    imageUrl: photo("photo-1577720643272-265f09367456"),
  },
  {
    id: "seed-winter-grid",
    seriesId: "seed-field-notes",
    title: "Winter Grid",
    medium: "Oil on Linen",
    size: "28 x 22 in",
    price: "$2,200",
    imageUrl: photo("photo-1547826039-bfc35e0f1ea8"),
  },
  {
    id: "seed-unmarked-acre",
    seriesId: "seed-field-notes",
    title: "Unmarked Acre",
    medium: "Mixed Media on Paper",
    size: "18 x 24 in",
    price: "$1,400",
    imageUrl: photo("photo-1579965342575-16428a7c8881"),
  },
];
