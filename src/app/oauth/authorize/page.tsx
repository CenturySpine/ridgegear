"use client";

// OAuth 2.0 consent screen (Ridgegear as the provider). Lands here when an
// ecosystem app (e.g. Planerz) redirects a signed-in Ridgegear user to
// request delegated access. Mirrors Planerz's own
// oauth_authorize_page.dart (the consumer side already built there).

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { httpsCallable } from "firebase/functions";
import { useAuth } from "@/contexts/auth-context";
import { functions } from "@/lib/firebase/functions";
import { Button } from "@/components/ui/Button";

type ClientPublicInfo = {
  displayName: string;
  scopesAllowed: string[];
};

export default function OAuthAuthorizePage() {
  return (
    <Suspense fallback={null}>
      <OAuthAuthorizePageContent />
    </Suspense>
  );
}

function OAuthAuthorizePageContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const clientId = searchParams.get("client_id") || "";
  const redirectUri = searchParams.get("redirect_uri") || "";
  const scope = searchParams.get("scope") || "";
  const state = searchParams.get("state") || "";

  const [clientInfo, setClientInfo] = useState<ClientPublicInfo | null>(null);
  const [loadingClient, setLoadingClient] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const here = `/oauth/authorize?${searchParams.toString()}`;
      router.replace(`/login?redirect=${encodeURIComponent(here)}`);
    }
  }, [loading, user, router, searchParams]);

  useEffect(() => {
    if (!user || !clientId) return;
    const getClientPublicInfo = httpsCallable<
      { clientId: string },
      ClientPublicInfo
    >(functions, "getOAuthClientPublicInfo");
    getClientPublicInfo({ clientId })
      .then((res) => setClientInfo(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Application inconnue"),
      )
      .finally(() => setLoadingClient(false));
  }, [user, clientId]);

  if (!clientId || !redirectUri || !state) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <p className="text-sm text-[var(--color-danger)]">
          Requête d&apos;autorisation invalide.
        </p>
      </div>
    );
  }

  async function handleDecision(approve: boolean) {
    if (!approve) {
      window.location.href = `${redirectUri}?error=access_denied&state=${encodeURIComponent(state)}`;
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const authorizeClient = httpsCallable<
        { clientId: string; redirectUri: string; scope: string; state: string },
        { redirectUrl: string }
      >(functions, "authorizeOAuthClient");
      const res = await authorizeClient({ clientId, redirectUri, scope, state });
      window.location.href = res.data.redirectUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="w-full max-w-sm space-y-6 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 shadow-[var(--shadow-sm)]">
        {loadingClient && (
          <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>
        )}

        {!loadingClient && clientInfo && (
          <>
            <div className="space-y-2 text-center">
              <p className="text-lg font-semibold text-[var(--text-primary)]">
                {clientInfo.displayName}
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                {clientInfo.displayName} demande à accéder à ton compte
                Ridgegear
                {scope ? ` (portée : ${scope})` : ""}.
              </p>
            </div>

            {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                disabled={submitting}
                onClick={() => handleDecision(false)}
              >
                Refuser
              </Button>
              <Button
                className="flex-1"
                disabled={submitting}
                onClick={() => handleDecision(true)}
              >
                Autoriser
              </Button>
            </div>
          </>
        )}

        {!loadingClient && !clientInfo && (
          <p className="text-sm text-[var(--color-danger)]">
            {error || "Application inconnue."}
          </p>
        )}
      </div>
    </div>
  );
}
