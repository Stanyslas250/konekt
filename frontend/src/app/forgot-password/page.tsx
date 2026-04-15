"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const res = await fetch("/api/auth/request-password-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        redirectTo: `${origin}/reset-password`,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error("Impossible d'envoyer l'email");
      return;
    }
    toast.success("Si cet email existe, un lien vous a été envoyé.");
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 animate-[gradientShift_12s_ease_infinite] bg-size-[300%_300%] bg-[linear-gradient(135deg,oklch(0.18_0.06_175),oklch(0.14_0.04_180),oklch(0.20_0.08_170),oklch(0.12_0.05_185))]" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 animate-[float_8s_ease-in-out_infinite] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 animate-[float_10s_ease-in-out_infinite_reverse] rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 mx-4 w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 backdrop-blur-sm">
              <span className="text-2xl font-bold text-primary">PF</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Mot de passe oublié
            </h1>
            <p className="mt-1.5 text-sm text-white/60">
              Nous enverrons un lien de réinitialisation à votre adresse email.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-white/80">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:border-primary/50 focus:ring-primary/30"
              />
            </div>
            <Button
              type="submit"
              className="w-full font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-primary/40"
              disabled={loading}
            >
              {loading ? "Envoi…" : "Envoyer le lien"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-white/40">
            <Link href="/login" className="font-medium text-primary transition-colors hover:text-primary/80">
              Retour à la connexion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
