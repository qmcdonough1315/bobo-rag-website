"use client";

export default function SiteError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="px-6 py-24 md:px-12">
      <h1 className="font-display text-4xl">This page could not be loaded.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-muted">{error.message}</p>
      <button type="button" onClick={reset} className="mt-8 text-sm underline underline-offset-4">
        Try again
      </button>
    </div>
  );
}
