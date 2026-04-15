"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import type { Portfolio } from "@/types/portfolio";
import type { WizardData } from "@/types/wizard";

export type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

const DEBOUNCE_MS = 1500;

export function useWizardAutoSave(portfolio: Portfolio | null) {
  const [wizard, setWizard] = useState<WizardData>({});
  const [status, setStatus] = useState<SaveStatus>("idle");

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestWizardRef = useRef<WizardData>({});
  const isSavingRef = useRef(false);
  const portfolioRef = useRef<Portfolio | null>(null);
  const initializedRef = useRef(false);

  portfolioRef.current = portfolio;

  if (portfolio && !initializedRef.current) {
    const w = portfolio.data?.wizard ?? {};
    initializedRef.current = true;
    latestWizardRef.current = w;
    if (wizard !== w) {
      setWizard(w);
    }
  }

  const persist = useCallback(async (data: WizardData) => {
    const p = portfolioRef.current;
    if (!p || isSavingRef.current) return;
    isSavingRef.current = true;
    setStatus("saving");
    try {
      await apiFetch(`/api/portfolios/${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          data: { ...p.data, wizard: data },
        }),
      });
      setStatus("saved");
      setTimeout(() => {
        setStatus((s) => (s === "saved" ? "idle" : s));
      }, 2000);
    } catch (e) {
      setStatus("error");
      toast.error(
        e instanceof Error ? e.message : "Sauvegarde impossible",
      );
    } finally {
      isSavingRef.current = false;
    }
  }, []);

  const scheduleSave = useCallback(
    (data: WizardData) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void persist(data);
      }, DEBOUNCE_MS);
    },
    [persist],
  );

  const updateWizard = useCallback(
    (partial: WizardData) => {
      const next = { ...latestWizardRef.current, ...partial };
      latestWizardRef.current = next;
      setWizard(next);
      setStatus("dirty");
      scheduleSave(next);
    },
    [scheduleSave],
  );

  const forceSave = useCallback(async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    await persist(latestWizardRef.current);
  }, [persist]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (
        status === "dirty" ||
        (timerRef.current !== null && status !== "idle")
      ) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [status]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return {
    wizard,
    updateWizard,
    forceSave,
    status,
  };
}
