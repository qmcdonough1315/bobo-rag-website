import { SiteFooter } from "@/components/site-footer";
import { SiteHeader, SiteHeaderLive } from "@/components/site-header";
import { Suspense } from "react";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Suspense fallback={<SiteHeader pathname="" />}>
        <SiteHeaderLive />
      </Suspense>
      <main id="content" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
