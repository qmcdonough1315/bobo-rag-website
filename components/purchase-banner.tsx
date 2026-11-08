import { purchaseEmail, purchaseNotice } from "@/lib/site";

export function PurchaseBanner() {
  const [before, after] = purchaseNotice.split(purchaseEmail);
  return (
    <aside className="border-y border-foreground/20 bg-banner px-6 py-5 md:px-12">
      <p className="max-w-3xl text-sm leading-6 text-foreground md:text-[15px]">
        {before}
        <a
          href={`mailto:${purchaseEmail}`}
          className="underline decoration-foreground/40 underline-offset-4"
        >
          {purchaseEmail}
        </a>
        {after}
      </p>
    </aside>
  );
}
