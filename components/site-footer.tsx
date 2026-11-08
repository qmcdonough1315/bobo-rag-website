import { artistName, purchaseEmail } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto flex flex-col gap-3 px-6 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-12">
      <p>{artistName}</p>
      <a href={`mailto:${purchaseEmail}`} className="underline-offset-4 hover:underline">
        {purchaseEmail}
      </a>
    </footer>
  );
}
