"use client";

import { syncSession } from "@/app/admin/actions";
import { createBrowserClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const supabase = createBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      if (!data.session) {
        setError("Sign-in did not return a session.");
        return;
      }
      const synced = await syncSession(
        data.session.access_token,
        data.session.refresh_token,
      );
      if (!synced.ok) {
        setError(synced.error);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign-in failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">Editor</p>
      <h1 className="mt-4 font-display text-4xl">Sign in</h1>
      <label className="mt-10 text-sm" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="mt-2 w-full border-b border-foreground/20 bg-transparent py-2 outline-none focus:border-foreground"
      />
      <label className="mt-6 text-sm" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="mt-2 w-full border-b border-foreground/20 bg-transparent py-2 outline-none focus:border-foreground"
      />
      {error ? (
        <p role="alert" className="mt-6 text-sm text-muted">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-10 w-fit border border-foreground px-5 py-2 text-sm disabled:opacity-50"
      >
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
