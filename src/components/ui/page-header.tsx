import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/contexts/SidebarContext";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
  showMenuButton?: boolean;
}

export function PageHeader({ title, description, children, className, showMenuButton = true }: PageHeaderProps) {
  let sidebarContext;
  try {
    sidebarContext = useSidebar();
  } catch {
    // Context not available, don't show menu button
    sidebarContext = null;
  }

  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6", className)}>
      <div className="flex items-center gap-3">
        {showMenuButton && sidebarContext && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={sidebarContext.toggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}
