import Link from "next/link";

export function SetupNotice() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">Editor</p>
      <h1 className="mt-4 font-display text-4xl">Connect Supabase</h1>
      <p className="mt-6 text-sm leading-6 text-muted">
        The public site is showing its built-in seed content until a project is connected.
        The editor signs in with email and password after these steps.
      </p>
      <ol className="mt-8 list-decimal space-y-3 pl-5 text-sm leading-6">
        <li>Create a project at supabase.com.</li>
        <li>
          Open the SQL editor and run <code className="text-foreground">supabase/schema.sql</code>.
        </li>
        <li>
          In Authentication, add an editor user. Enable the Email provider, and auto-confirm the user if email delivery is not set up.
        </li>
        <li>
          Set <code className="text-foreground">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="text-foreground">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
          <code className="text-foreground">.env.local</code>, then restart the dev server.
        </li>
      </ol>
      <Link href="/" className="mt-10 text-sm underline underline-offset-4">
        View the site
      </Link>
    </div>
  );
}
