import Link from "next/link";

export default function SeriesNotFound() {
  return (
    <div className="px-6 py-24 md:px-12">
      <h1 className="font-display text-4xl">This series is not in the portfolio.</h1>
      <Link href="/portfolio" className="mt-8 inline-block text-sm underline underline-offset-4">
        Portfolio
      </Link>
    </div>
  );
}
