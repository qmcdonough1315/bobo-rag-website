import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col justify-center px-6 py-24">
      <h1 className="font-display text-4xl">This page is not here.</h1>
      <Link href="/" className="mt-8 text-sm underline underline-offset-4">
        Bobo Raghuvir
      </Link>
    </div>
  );
}
