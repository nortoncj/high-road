import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { requireAdmin } from "@/lib/admin/auth";
import { countNewLeads } from "@/lib/admin/data";
import { countDueTodos } from "@/lib/admin/tasks";
import { AppSidebar } from "@/components/admin/AppSidebar";
import { MainArea } from "@/components/admin/MainArea";
import { TopBar } from "@/components/admin/TopBar";
import { SidebarInset, SidebarProvider } from "@/components/admin/ui/sidebar";

/** The signed-in shell: sidebar, glass top bar, content. Login and confirm sit outside this group. */
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const [newLeads, dueTodos, cookieStore] = await Promise.all([countNewLeads(), countDueTodos(), cookies()]);
  // shadcn's sidebar remembers collapsed/expanded in this cookie. Reading it here avoids a flash.
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <a
        href="#main"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <AppSidebar admin={{ id: admin.id, name: admin.name, email: admin.email, role: admin.role }} newLeads={newLeads} dueTodos={dueTodos} />
      <SidebarInset className="bg-shore min-w-0">
        <TopBar />
        {/* SidebarInset already renders <main>, so this is a div. The Studio page gets the whole area. */}
        <MainArea>{children}</MainArea>
      </SidebarInset>
    </SidebarProvider>
  );
}
