import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/contexts/SidebarContext";

export function MainLayout() {
  return (
    <SidebarProvider>
      <LayoutShell />
    </SidebarProvider>
  );
}

function LayoutShell() {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen w-full bg-background">
      <AppSidebar />
      <main
        className={cn(
          "min-h-screen overflow-auto transition-[margin-left] duration-300",
          // Pas de marge sur mobile : la sidebar est en superposition
          collapsed ? "md:ml-16" : "md:ml-64"
        )}
      >
        <div className="container py-6 px-4 md:px-8 max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
