"use client";

import { artistName, navItems } from "@/lib/site";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export function SiteHeaderLive() {
  const pathname = usePathname();
  return <SiteHeader pathname={pathname} />;
}

export function SiteHeader({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState(pathname);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  if (pathname !== path) {
    setPath(pathname);
    setOpen(false);
  }

  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="px-6 pt-10 pb-8 md:px-12 md:pt-16 md:pb-10">
      <div className="flex items-start justify-between gap-8">
        <Link
          href="/"
          className="font-display text-[1.85rem] leading-none tracking-[-0.03em] md:text-5xl"
        >
          {artistName}
        </Link>
        <nav className="hidden items-center gap-8 pt-2 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} pathname={pathname} />
          ))}
        </nav>
        <button
          type="button"
          className="mt-1 flex flex-col gap-1.5 md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(true)}
        >
          <span className="sr-only">Open menu</span>
          <span className="block h-px w-6 bg-foreground" />
          <span className="block h-px w-6 bg-foreground" />
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 flex flex-col bg-background px-6 pt-10 md:hidden"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
          >
            <div className="flex items-start justify-between">
              <Link href="/" className="font-display text-[1.85rem] leading-none">
                {artistName}
              </Link>
              <button
                ref={closeRef}
                type="button"
                className="px-1 text-sm"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
            <nav className="mt-20 flex flex-col gap-8" aria-label="Mobile">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-display text-4xl ${isActive(pathname, item.href) ? "underline decoration-foreground/40 underline-offset-8" : ""}`}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function NavLink({ href, pathname }: { href: string; pathname: string }) {
  const item = navItems.find((entry) => entry.href === href);
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`pb-1 text-[0.95rem] ${
        active
          ? "font-medium shadow-[inset_0_-1px_0_0_rgba(26,26,26,0.45)]"
          : "hover:shadow-[inset_0_-1px_0_0_rgba(26,26,26,0.28)]"
      }`}
    >
      {item?.label}
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/portfolio") {
    return pathname === "/portfolio" || pathname.startsWith("/portfolio/");
  }
  return pathname === href;
}
