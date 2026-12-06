"use client";

import { usePathname } from "next/navigation";
import { adminNav } from "@/content/admin";
import { Separator } from "@/components/admin/ui/separator";
import { SidebarTrigger } from "@/components/admin/ui/sidebar";
import { PAGE_X, isFullBleed } from "./MainArea";

/** Sticky glass card: the menu button (opens the nav on phones) and where you are. */
export function TopBar() {
  const pathname = usePathname();
  const current =
    adminNav.find((n) => n.href !== "/admin" && (pathname === n.href || pathname.startsWith(`${n.href}/`))) ??
    adminNav[0];

  return (
    // A floating card: level with the sidebar's top, and the same side padding as the page below so
    // its edges line up with the content cards. On the Studio page, the Studio's 12px gutter instead.
    // Content scrolls under the glass.
    <header className="sticky top-0 z-20 shrink-0 pt-[calc(0.75rem+env(safe-area-inset-top))]">
      <div className={isFullBleed(pathname) ? "px-3 md:pl-0" : PAGE_X}>
        <div className="bg-card/75 supports-[backdrop-filter]:bg-card/60 flex h-14 w-full items-center gap-2 rounded-xl border px-3 shadow-sm backdrop-blur-md">
          <SidebarTrigger className="size-9" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <span className="text-sm font-medium">{current.label}</span>
        </div>
      </div>
    </header>
  );
}
