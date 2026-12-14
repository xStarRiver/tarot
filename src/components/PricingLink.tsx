"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Link to the service plans. "/" and "/love" each have their own #pricing
// section, so stay on the page with a plain <a>: the browser always scrolls for
// it (next/link skips the scroll when the URL already ends in #pricing) and
// ?gclid=… stays in the URL. Other pages go to the homepage plans.
export function PricingLink({ className, children }: { className?: string; children: ReactNode }) {
  const pathname = usePathname();
  return pathname === "/" || pathname === "/love" ? (
    <a href="#pricing" className={className}>
      {children}
    </a>
  ) : (
    <Link href="/#pricing" className={className}>
      {children}
    </Link>
  );
}
