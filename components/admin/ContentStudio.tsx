"use client";

import { NextStudio } from "next-sanity/studio";
import { useTheme } from "next-themes";
import config from "@/sanity.config";

/**
 * The Sanity Studio inside the admin shell. NextStudio sizes itself to the whole window (100vh),
 * so the overrides below make it fill this box instead and leave the top bar where it is.
 * Follows the admin's light/dark setting.
 */
export function ContentStudio() {
  const { resolvedTheme } = useTheme();

  return (
    // Same 12px gutter as the floating sidebar (which already supplies the left one on desktop),
    // and the Studio framed like the cards on the other tabs.
    <div data-bleed className="h-[calc(100svh-3.5rem-env(safe-area-inset-top))] px-3 pb-3 md:pl-0">
      <div className="bg-card h-full overflow-hidden rounded-xl border shadow-sm [&_[data-ui=NextStudioLayout]]:h-full! [&_[data-ui=NextStudioLayout]]:max-h-full!">
        <NextStudio config={config} scheme={resolvedTheme === "dark" ? "dark" : "light"} />
      </div>
    </div>
  );
}
