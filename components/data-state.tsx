export function DataError({ message }: { message: string }) {
  return (
    <div className="px-6 py-24 md:px-12">
      <h1 className="font-display text-4xl">This page could not be loaded.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-muted">{message}</p>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-6 py-24 md:px-12">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-muted">{body}</p>
    </div>
  );
}
