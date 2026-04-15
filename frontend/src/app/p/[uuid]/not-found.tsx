import Link from "next/link";

export default function SharedNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-8 text-center">
      <div className="space-y-2">
        <h1 className="text-6xl font-black text-primary">404</h1>
        <h2 className="text-2xl font-semibold">Portfolio introuvable</h2>
        <p className="max-w-md text-muted-foreground">
          Ce lien de partage est invalide ou a expiré.
          Les liens gratuits sont valides 24 heures.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Retour à l'accueil
      </Link>
    </div>
  );
}
