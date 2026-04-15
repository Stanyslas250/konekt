"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) {
      toast.error("Lien invalide ou expiré.");
      return;
    }
    setLoading(true);
    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message ?? "Réinitialisation impossible");
      return;
    }
    toast.success("Mot de passe mis à jour");
    router.push("/login");
  }

  const shell = (children: React.ReactNode) => (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 animate-[gradientShift_12s_ease_infinite] bg-size-[300%_300%] bg-[linear-gradient(135deg,oklch(0.18_0.06_175),oklch(0.14_0.04_180),oklch(0.20_0.08_170),oklch(0.12_0.05_185))]" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 animate-[float_8s_ease-in-out_infinite] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 animate-[float_10s_ease-in-out_infinite_reverse] rounded-full bg-primary/10 blur-3xl" />
      <div className="relative z-10 mx-4 w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          {children}
        </div>
      </div>
    </div>
  );

  if (!token) {
    return shell(
      <>
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 backdrop-blur-sm">
            <span className="text-2xl font-bold text-primary">PF</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Lien invalide</h1>
          <p className="mt-1.5 text-sm text-white/60">
            Demandez un nouveau lien depuis la page « Mot de passe oublié ».
          </p>
        </div>
        <Link href="/forgot-password" className={cn(buttonVariants(), "w-full font-semibold shadow-lg shadow-primary/25")}>
          Retour
        </Link>
      </>,
    );
  }

  return shell(
    <>
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 backdrop-blur-sm">
          <span className="text-2xl font-bold text-primary">PF</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Nouveau mot de passe</h1>
        <p className="mt-1.5 text-sm text-white/60">
          Choisissez un mot de passe sécurisé (min. 8 caractères).
        </p>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-white/80">Nouveau mot de passe</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="8 caractères minimum"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:border-primary/50 focus:ring-primary/30"
          />
        </div>
        <Button
          type="submit"
          className="w-full font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-primary/40"
          disabled={loading}
        >
          {loading ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </form>
    </>,
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center p-6 text-muted-foreground">
          Chargement…
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
