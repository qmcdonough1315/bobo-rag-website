import { artistName, purchaseEmail } from "@/lib/site";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto flex flex-col gap-3 px-6 py-10 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-12">
      <Link href="/admin/login" className="w-fit">
        {artistName}
      </Link>
      <a href={`mailto:${purchaseEmail}`} className="underline-offset-4 hover:underline">
        {purchaseEmail}
      </a>
    </footer>
  );
}
