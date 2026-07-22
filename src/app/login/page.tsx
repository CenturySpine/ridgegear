"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export default function LoginPage() {
  const { user, loading, signIn, signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/home");
    }
  }, [loading, user, router]);

  if (!loading && user) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
      }
      router.replace("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    try {
      await signInWithGoogle();
      router.replace("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="w-full max-w-sm space-y-6 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-[var(--shadow-sm)]">
        <div className="space-y-1 text-center">
          <h1 className="flex items-center justify-center gap-2 text-xl font-extrabold text-[var(--forest-800)]">
            <Icon name="mountains" weight="fill" color="var(--clay-600)" size={24} />
            Ridgegear
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {mode === "signin" ? "Connecte-toi à ton compte" : "Crée ton compte"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="email"
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="password"
            label="Mot de passe"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

          <Button type="submit" disabled={submitting} className="w-full">
            {mode === "signin" ? "Se connecter" : "Créer le compte"}
          </Button>
        </form>

        <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
          <div className="h-px flex-1 bg-[var(--border-default)]" />
          ou
          <div className="h-px flex-1 bg-[var(--border-default)]" />
        </div>

        <Button variant="secondary" onClick={handleGoogle} className="w-full">
          Continuer avec Google
        </Button>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="w-full text-center text-sm text-[var(--text-secondary)] underline"
        >
          {mode === "signin"
            ? "Pas de compte ? Inscris-toi"
            : "Déjà un compte ? Connecte-toi"}
        </button>

        <a
          href="https://planerz.centuryspine.org/about"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center text-sm text-[var(--text-tertiary)] underline"
        >
          À propos
        </a>
      </div>
    </div>
  );
}
