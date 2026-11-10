"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="px-6 py-24">
      <h1 className="font-display text-4xl">The editor could not be loaded.</h1>
      <p className="mt-4 max-w-xl text-sm text-muted">{error.message}</p>
      <button type="button" onClick={reset} className="mt-8 text-sm underline underline-offset-4">
        Try again
      </button>
    </div>
  );
}
