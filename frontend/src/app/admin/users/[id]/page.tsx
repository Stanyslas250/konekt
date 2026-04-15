"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import { apiFetch } from "@/lib/api";
import type { AdminUserDetail } from "@/types/admin";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const userId = params.id;

  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<"free" | "paid">("free");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const u = (await apiFetch(
        `/api/admin/users/${userId}`,
      )) as AdminUserDetail;
      setUser(u);
      setPlan(u.plan === "paid" ? "paid" : "free");
      setRole(u.role === "admin" ? "admin" : "user");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Chargement impossible");
      router.push("/admin/users");
    } finally {
      setLoading(false);
    }
  }, [userId, router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!user) return;
    const body: { plan?: string; role?: string } = {};
    if (plan !== user.plan) body.plan = plan;
    if (role !== user.role) body.role = role;
    if (Object.keys(body).length === 0) {
      toast.message("Aucune modification");
      return;
    }
    setSaving(true);
    try {
      const updated = (await apiFetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      })) as AdminUserDetail;
      setUser(updated);
      toast.success("Utilisateur mis à jour");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/users"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "mb-2 -ml-2 gap-1.5 text-muted-foreground",
            )}
          >
            <ArrowLeft className="h-4 w-4" />
            Liste des utilisateurs
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {user.name ?? user.email}
          </h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Button onClick={() => void save()} disabled={saving} className="gap-2">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Enregistrer
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Abonnement & accès</CardTitle>
          <CardDescription>
            Plan et rôle synchronisés avec la base (Better Auth). Inscription :{" "}
            {formatDate(user.created_at)}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Plan</Label>
            <Select
              value={plan}
              onValueChange={(v) => setPlan(v as "free" | "paid")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="free">Gratuit (quotas PDF, liens 24h)</SelectItem>
                <SelectItem value="paid">Payant (PDF illimité, liens permanents)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Rôle</Label>
            <Select
              value={role}
              onValueChange={(v) => setRole(v as "user" | "admin")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Utilisateur</SelectItem>
                <SelectItem value="admin">Administrateur</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2 flex flex-wrap gap-3 text-sm">
            <span className="text-muted-foreground">État actuel :</span>
            <Badge variant="outline">{user.plan === "paid" ? "Payant" : "Gratuit"}</Badge>
            <Badge variant="secondary">{user.role}</Badge>
            <span className="text-muted-foreground">
              PDF ce mois :{" "}
              <span className="font-medium text-foreground">
                {user.pdf_exports_this_month}
              </span>
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Portfolios ({user.portfolios.length})</CardTitle>
          <CardDescription>
            Projets associés à cet utilisateur.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user.portfolios.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun portfolio.</p>
          ) : (
            <ul className="divide-y divide-border rounded-md border">
              {user.portfolios.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <span className="font-medium">{p.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{p.mode}</Badge>
                    <Badge variant={p.is_active ? "default" : "secondary"}>
                      {p.is_active ? "actif" : "inactif"}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
