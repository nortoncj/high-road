"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Pages that fill the whole content area, with no padding or max width: the Sanity Studio. */
const FULL_BLEED = ["/admin/content"];

export const isFullBleed = (pathname: string) => FULL_BLEED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/** The page padding and width, shared with the top bar so its edges line up with the content. */
export const PAGE_X = "mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8";

/**
 * The padded content area. Decided by the URL, not by a CSS :has() check on the page: Next keeps
 * recently visited pages in the DOM (hidden), so the Studio would still "be there" on Projects.
 */
export function MainArea({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const bleed = isFullBleed(pathname);

  return (
    <div
      id="main"
      tabIndex={-1}
      className={
        bleed
          ? "flex w-full flex-1 flex-col outline-none"
          : `${PAGE_X} flex flex-1 flex-col gap-5 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] outline-none sm:gap-6 sm:py-6 lg:py-8`
      }
    >
      {children}
    </div>
  );
}
