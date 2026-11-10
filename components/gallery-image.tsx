import Image from "next/image";

const optimizedHosts = [
  /^https:\/\/images\.unsplash\.com\//,
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//,
];

export function GalleryImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) return null;

  if (!optimizedHosts.some((pattern) => pattern.test(src))) {
    return (
      // CMS image URLs are not limited to the optimizer allowlist.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${className}`} />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
