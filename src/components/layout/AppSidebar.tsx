import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Wallet,
  Users,
  Handshake,
  Settings,
  ChevronLeft,
  Menu,
  LogOut,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/contexts/SidebarContext";

const menuItems = [
  { path: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { path: "/residences", label: "Résidences & Logements", icon: Building2 },
  { path: "/reservations", label: "Réservations", icon: CalendarCheck },
  { path: "/finances", label: "Finances", icon: Wallet },
  { path: "/clients", label: "Clients", icon: Users },
  { path: "/partenaires", label: "Partenaires", icon: Handshake },
  { path: "/historique-bons", label: "Historique des bons", icon: FileText },
  { path: "/parametres", label: "Paramètres", icon: Settings },
];

export function AppSidebar() {
  const location = useLocation();
  const { collapsed, setCollapsed } = useSidebar();
  const { signOut, user } = useAuth();

  return (
    <>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col bg-sidebar transition-all duration-300",
          collapsed ? "-translate-x-full md:translate-x-0 md:w-16" : "w-64 md:w-64",
          "md:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className={cn(
          "flex items-center h-16 px-4 border-b border-sidebar-border",
          collapsed ? "md:justify-center" : "justify-between"
        )}>
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
                <Building2 className="h-5 w-5 text-sidebar-primary-foreground" />
              </div>
              <div>
                <h1 className="text-base font-semibold text-sidebar-foreground">GestLoc</h1>
                <p className="text-xs text-sidebar-muted">Gestion immobilière</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="h-9 w-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Building2 className="h-5 w-5 text-sidebar-primary-foreground" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "hidden md:flex text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent",
              collapsed && "md:hidden"
            )}
            onClick={() => setCollapsed(!collapsed)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;

            const link = (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent",
                  collapsed && "md:justify-center md:px-2"
                )}
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setCollapsed(true);
                  }
                }}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );

            if (!collapsed) {
              return link;
            }

            return (
              <Tooltip key={item.path}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        {/* User section and logout */}
        <div className={cn(
          "p-3 border-t border-sidebar-border",
          collapsed && "md:flex md:flex-col md:items-center"
        )}>
          {!collapsed && user && (
            <div className="mb-2 px-3 py-2 text-xs text-sidebar-muted truncate">
              {user.email}
            </div>
          )}
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent",
              collapsed && "md:justify-center md:px-2"
            )}
            onClick={signOut}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>Déconnexion</span>}
          </Button>
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="hidden md:flex p-3 border-t border-sidebar-border">
            <Button
              variant="ghost"
              size="icon"
              className="w-full text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={() => setCollapsed(false)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        )}
      </aside>

      {/* Mobile backdrop */}
      {!collapsed && (
        <div
          className="md:hidden fixed inset-0 bg-foreground/20 backdrop-blur-sm z-30"
          onClick={() => setCollapsed(true)}
        />
      )}
    </>
  );
}
