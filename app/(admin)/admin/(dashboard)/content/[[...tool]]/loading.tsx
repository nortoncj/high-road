import { Skeleton } from "@/components/admin/ui/skeleton";

/** The Studio fills the content area, so the placeholder does too. */
export default function ContentLoading() {
  return (
    <div aria-busy="true" aria-label="Loading content" className="h-[calc(100svh-4.25rem-env(safe-area-inset-top))] p-3 md:pl-0">
      <Skeleton className="size-full rounded-xl" />
    </div>
  );
}
