import { Outlet } from "react-router-dom";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { Header } from "@/components/layout/Header";

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen">
      <aside className="no-print hidden w-64 shrink-0 lg:block">
        <div className="fixed h-screen w-64">
          <SidebarNav />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="no-print">
          <Header />
        </div>
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 print:p-0">
          <div className="mx-auto w-full max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
