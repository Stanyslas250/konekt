"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  User,
  Mail,
  Lock,
  AlertTriangle,
  Loader2,
  Save,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name);
    }
  }, [session]);

  async function handleUpdateName(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom ne peut pas être vide.");
      return;
    }
    setSavingName(true);
    try {
      const { error } = await authClient.updateUser({ name: name.trim() });
      if (error) {
        toast.error(error.message ?? "Impossible de mettre à jour le profil.");
      } else {
        toast.success("Profil mis à jour.");
      }
    } catch {
      toast.error("Impossible de mettre à jour le profil.");
    } finally {
      setSavingName(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }
    setSavingPassword(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });
      if (error) {
        toast.error(error.message ?? "Impossible de changer le mot de passe.");
      } else {
        toast.success("Mot de passe modifié.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      toast.error("Impossible de changer le mot de passe.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirm !== "SUPPRIMER") {
      toast.error("Tapez SUPPRIMER pour confirmer.");
      return;
    }
    setDeleting(true);
    try {
      const { error } = await authClient.deleteUser();
      if (error) {
        toast.error(error.message ?? "Impossible de supprimer le compte.");
      } else {
        toast.success("Compte supprimé.");
        window.location.href = "/";
      }
    } catch {
      toast.error("Impossible de supprimer le compte.");
    } finally {
      setDeleting(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Chargement…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Paramètres</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gérez votre profil et les paramètres de votre compte.
        </p>
      </div>

      {/* Profile Section */}
      <form
        onSubmit={handleUpdateName}
        className="rounded-xl border border-border bg-card p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Profil</h2>
            <p className="text-sm text-muted-foreground">
              Modifiez votre nom d&apos;affichage.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Nom
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Votre nom"
            />
          </div>
          <Button
            type="submit"
            disabled={savingName}
            className="gap-2"
            size="sm"
          >
            {savingName ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Enregistrer
          </Button>
        </div>
      </form>

      {/* Email Section */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
            <Mail className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Email</h2>
            <p className="text-sm text-muted-foreground">
              Votre adresse email de connexion.
            </p>
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-sm font-medium">Adresse email</Label>
          <Input
            value={session?.user?.email ?? ""}
            disabled
            className="bg-muted/50"
          />
          <p className="text-xs text-muted-foreground">
            L&apos;adresse email ne peut pas être modifiée.
          </p>
        </div>
      </div>

      {/* Password Section */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-xl border border-border bg-card p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
            <Lock className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Mot de passe</h2>
            <p className="text-sm text-muted-foreground">
              Modifiez votre mot de passe de connexion.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-pw" className="text-sm font-medium">
              Mot de passe actuel
            </Label>
            <Input
              id="current-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="new-pw" className="text-sm font-medium">
                Nouveau mot de passe
              </Label>
              <Input
                id="new-pw"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pw" className="text-sm font-medium">
                Confirmer le mot de passe
              </Label>
              <Input
                id="confirm-pw"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={
              savingPassword || !currentPassword || !newPassword || !confirmPassword
            }
            className="gap-2"
            size="sm"
          >
            {savingPassword ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            Changer le mot de passe
          </Button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="rounded-xl border border-destructive/30 bg-card p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-destructive">
              Zone dangereuse
            </h2>
            <p className="text-sm text-muted-foreground">
              Actions irréversibles sur votre compte.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            La suppression de votre compte est définitive. Tous vos portfolios,
            exports et données seront supprimés.
          </p>
          <div className="space-y-2">
            <Label htmlFor="delete-confirm" className="text-sm font-medium">
              Tapez <span className="font-bold text-destructive">SUPPRIMER</span>{" "}
              pour confirmer
            </Label>
            <Input
              id="delete-confirm"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="SUPPRIMER"
              className={cn(
                deleteConfirm === "SUPPRIMER" &&
                  "border-destructive/50 focus-visible:ring-destructive/30",
              )}
            />
          </div>
          <Button
            variant="destructive"
            disabled={deleting || deleteConfirm !== "SUPPRIMER"}
            onClick={handleDeleteAccount}
            className="gap-2"
            size="sm"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            Supprimer mon compte
          </Button>
        </div>
      </div>
    </div>
  );
}
