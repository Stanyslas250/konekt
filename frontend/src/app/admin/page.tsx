"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Palette, FileText, Users } from "lucide-react";
import type { AdminUserListResponse } from "@/types/admin";

import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminDashboard() {
  const [templateCount, setTemplateCount] = useState<number | null>(null);
  const [cmsCount, setCmsCount] = useState<number | null>(null);
  const [userTotal, setUserTotal] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [tpls, pages, users] = await Promise.all([
          apiFetch("/api/admin/templates") as Promise<unknown[]>,
          apiFetch("/api/admin/cms") as Promise<unknown[]>,
          apiFetch("/api/admin/users?page=1&page_size=1") as Promise<
            AdminUserListResponse
          >,
        ]);
        if (!cancelled) {
          setTemplateCount(tpls.length);
          setCmsCount(pages.length);
          setUserTotal(users.total);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Administration</h1>
        <p className="text-sm text-muted-foreground">
          Gérez les templates et le contenu de la plateforme.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Templates</CardTitle>
            <Palette className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{templateCount ?? "–"}</p>
            <Link
              href="/admin/templates"
              className={cn(
                buttonVariants({ variant: "link", size: "sm" }),
                "mt-2 px-0",
              )}
            >
              Gérer les templates →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pages CMS</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{cmsCount ?? "–"}</p>
            <Link
              href="/admin/cms"
              className={cn(
                buttonVariants({ variant: "link", size: "sm" }),
                "mt-2 px-0",
              )}
            >
              Gérer les pages →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Utilisateurs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{userTotal ?? "–"}</p>
            <Link
              href="/admin/users"
              className={cn(
                buttonVariants({ variant: "link", size: "sm" }),
                "mt-2 px-0",
              )}
            >
              Gérer les utilisateurs →
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
