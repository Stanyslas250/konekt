"use client";

import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return null;

  return (
    <footer className="border-t border-border/50 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary shadow-sm shadow-primary/25">
              <span className="text-[10px] font-bold text-primary-foreground">PF</span>
            </div>
            <span className="text-sm font-bold tracking-tight text-primary">PortfolioForge</span>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} PortfolioForge. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
