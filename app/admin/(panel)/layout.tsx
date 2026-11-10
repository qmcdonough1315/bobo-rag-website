import { SignOutButton } from "@/components/admin/sign-out-button";
import { SetupNotice } from "@/components/admin/setup-notice";
import { AdminSkeleton } from "@/components/skeletons";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Editor",
};

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <PanelGate>{children}</PanelGate>
    </Suspense>
  );
}

async function PanelGate({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) return <SetupNotice />;

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-6 md:px-12">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Editor</p>
          <p className="mt-1 text-sm">{data.user.email}</p>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="text-sm underline underline-offset-4">
            View site
          </Link>
          <SignOutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
