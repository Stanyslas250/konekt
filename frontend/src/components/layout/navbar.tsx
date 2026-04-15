"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Shield, X } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/dashboard", label: "Dashboard" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setMounted(true));
  }, []);

  const isAdmin =
    session?.user &&
    "role" in session.user &&
    (session.user as { role?: string }).role === "admin";

  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary shadow-sm shadow-primary/25">
            <span className="text-xs font-bold text-primary-foreground">PF</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-primary">PortfolioForge</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "text-sm transition-colors hover:text-primary",
                mounted && pathname === href ? "text-primary font-medium" : "text-muted-foreground",
              )}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {session?.user ? (
            <>
              <span className="mr-2 text-sm text-muted-foreground">
                {session.user.name ?? session.user.email}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await authClient.signOut();
                  window.location.href = "/";
                }}
              >
                Déconnexion
              </Button>
              <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }), "shadow-md shadow-primary/20")}>
                Dashboard
              </Link>
              {isAdmin && (
                <Link href="/admin" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}>
                  <Shield className="h-3 w-3" />
                  Admin
                </Link>
              )}
            </>
          ) : (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
                Connexion
              </Link>
              <Link href="/register" className={cn(buttonVariants({ size: "sm" }), "shadow-md shadow-primary/20")}>
                Commencer
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-border/50 bg-background px-4 pb-4 md:hidden">
          <div className="flex flex-col gap-3 pt-3">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "text-sm transition-colors hover:text-primary",
                  mounted && pathname === href ? "text-primary font-medium" : "text-muted-foreground",
                )}
              >
                {label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              {session?.user ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      await authClient.signOut();
                      window.location.href = "/";
                    }}
                  >
                    Déconnexion
                  </Button>
                  <Link
                    href="/dashboard"
                    className={cn(buttonVariants({ size: "sm" }))}
                    onClick={() => setMobileOpen(false)}
                  >
                    Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
                      onClick={() => setMobileOpen(false)}
                    >
                      <Shield className="h-3 w-3" />
                      Admin
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                    onClick={() => setMobileOpen(false)}
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/register"
                    className={cn(buttonVariants({ size: "sm" }))}
                    onClick={() => setMobileOpen(false)}
                  >
                    Commencer
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
