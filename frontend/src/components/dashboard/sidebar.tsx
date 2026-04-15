"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Brush,
  LayoutTemplate,
  Settings,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MAIN_NAV = [
  {
    href: "/dashboard/new",
    label: "Portfolio Builder",
    icon: Brush,
    exact: false,
    highlight: true,
  },
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/dashboard/templates",
    label: "Templates",
    icon: LayoutTemplate,
    exact: false,
  },
] as const;

const BOTTOM_NAV = [
  {
    href: "/dashboard/settings",
    label: "Paramètres",
    icon: Settings,
    exact: false,
  },
  {
    href: "/dashboard/billing",
    label: "Billing",
    icon: CreditCard,
    exact: false,
  },
] as const;

export function DashboardSidebar({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setMounted(true));
  }, []);

  const plan =
    session?.user && "plan" in session.user
      ? String((session.user as { plan?: string }).plan ?? "free")
      : "free";

  const initials = mounted
    ? session?.user?.name
      ? session.user.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)
      : session?.user?.email?.charAt(0).toUpperCase() ?? "?"
    : "?";

  const displayName = mounted
    ? session?.user?.name ?? session?.user?.email ?? "Utilisateur"
    : "Utilisateur";

  const renderNavItem = (
    item: { href: string; label: string; icon: React.ElementType; exact: boolean; highlight?: boolean },
  ) => {
    const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
    const Icon = item.icon;
    const isHighlight = "highlight" in item && item.highlight;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
          active && isHighlight
            ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
            : active
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : isHighlight
                ? "bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground hover:shadow-md hover:shadow-primary/25"
                : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {item.label}
      </Link>
    );
  };

  return (
    <aside className="flex h-full w-[260px] flex-col bg-sidebar">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary shadow-md shadow-primary/25">
          <Sparkles className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="text-lg font-bold tracking-tight text-sidebar-foreground">
          PortfolioForge
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 pt-2">
        {MAIN_NAV.map((item) => renderNavItem(item))}
      </nav>

      <div className="space-y-1 px-3 pb-2">
        {BOTTOM_NAV.map((item) => renderNavItem(item))}
      </div>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-lg p-2">
          <Avatar>
            <AvatarFallback className="bg-primary/15 text-xs font-medium text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-sidebar-foreground">
              {displayName}
            </p>
            <Badge
              variant="outline"
              className={cn(
                "mt-0.5 h-4 px-1.5 text-[10px] leading-none",
                plan === "paid"
                  ? "border-emerald-500/40 text-emerald-500"
                  : "border-amber-500/40 text-amber-500",
              )}
            >
              {plan === "paid" ? "Pro" : "Gratuit"}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 text-sidebar-foreground/40 hover:text-sidebar-foreground"
            onClick={async () => {
              await authClient.signOut();
              window.location.href = "/";
            }}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
