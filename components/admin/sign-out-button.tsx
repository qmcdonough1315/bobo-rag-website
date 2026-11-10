"use client";

import { signOut } from "@/app/admin/actions";
import { createBrowserClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    try {
      const supabase = createBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // The server cookie is cleared next, even if the browser session is already gone.
    }
    await signOut();
    router.push("/admin/login");
    router.refresh();
    setPending(false);
  }

  return (
    <button type="button" onClick={() => void onClick()} disabled={pending} className="text-sm underline underline-offset-4">
      Sign out
    </button>
  );
}
