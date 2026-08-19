"use client";

// Administration-only screen (this whole section is intentionally out of
// the ordinary UI polish budget — a working tool for the app owner):
// registers third-party apps (e.g. Planerz) allowed to use the OAuth
// consent flow to access a user's Ridgegear account on their behalf.

import { useEffect, useState } from "react";
import { httpsCallable } from "firebase/functions";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase/client";
import { functions } from "@/lib/firebase/functions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type OAuthClientSummary = {
  clientId: string;
  displayName: string;
  iconUrl: string;
  redirectUris: string[];
  scopesAllowed: string[];
};

const listOAuthClients = httpsCallable<
  Record<string, never>,
  { clients: OAuthClientSummary[] }
>(functions, "listOAuthClients");
const createOAuthClient = httpsCallable<
  {
    clientId: string;
    displayName: string;
    iconUrl: string;
    redirectUris: string[];
    scopesAllowed: string[];
  },
  { clientId: string; clientSecret: string }
>(functions, "createOAuthClient");
const deleteOAuthClient = httpsCallable<{ clientId: string }, { deleted: boolean }>(
  functions,
  "deleteOAuthClient",
);

export default function AdminOAuthClientsPage() {
  const { user, loading } = useAuth();
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [clients, setClients] = useState<OAuthClientSummary[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [pendingSecret, setPendingSecret] = useState<{
    clientId: string;
    clientSecret: string;
  } | null>(null);
  const [toDelete, setToDelete] = useState<OAuthClientSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [clientId, setClientId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [redirectUri, setRedirectUri] = useState("");
  const [scopesAllowed, setScopesAllowed] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      setIsOwner(snap.exists() && snap.data().isApplicationOwner === true);
    });
  }, [loading, user]);

  function refreshClients() {
    setLoadingClients(true);
    listOAuthClients({})
      .then((res) => setClients(res.data.clients))
      .finally(() => setLoadingClients(false));
  }

  useEffect(() => {
    if (isOwner) refreshClients();
  }, [isOwner]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await createOAuthClient({
        clientId: clientId.trim(),
        displayName: displayName.trim(),
        iconUrl: iconUrl.trim(),
        redirectUris: [redirectUri.trim()],
        scopesAllowed: scopesAllowed
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setPendingSecret(res.data);
      setShowCreate(false);
      setClientId("");
      setDisplayName("");
      setIconUrl("");
      setRedirectUri("");
      setScopesAllowed("");
      refreshClients();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de la création");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    try {
      await deleteOAuthClient({ clientId: toDelete.clientId });
      setToDelete(null);
      refreshClients();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de la suppression");
      setToDelete(null);
    }
  }

  if (loading || isOwner === null) {
    return <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>;
  }

  if (!isOwner) {
    return (
      <p className="text-sm text-[var(--color-danger)]">
        Accès réservé aux administrateurs.
      </p>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">
          Applications tierces (OAuth)
        </h1>
        <Button onClick={() => setShowCreate(true)}>Enregistrer une application</Button>
      </div>

      {error && <p className="mt-4 text-sm text-[var(--color-danger)]">{error}</p>}

      {loadingClients && (
        <p className="mt-6 text-sm text-[var(--text-tertiary)]">Chargement...</p>
      )}

      {!loadingClients && clients.length === 0 && (
        <p className="mt-6 text-sm text-[var(--text-tertiary)]">
          Aucune application tierce enregistrée.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {clients.map((client) => (
          <div
            key={client.clientId}
            className="flex items-start justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
          >
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                {client.displayName}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                client_id : {client.clientId}
                <br />
                Redirect : {client.redirectUris.join(", ")}
                <br />
                Portées : {client.scopesAllowed.join(", ")}
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setToDelete(client)}>
              Supprimer
            </Button>
          </div>
        ))}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-[rgba(28,26,23,0.45)]">
          <form
            onSubmit={handleCreate}
            className="w-[90%] max-w-[420px] space-y-4 rounded-lg bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-lg)]"
          >
            <p className="text-lg font-semibold text-[var(--text-primary)]">
              Nouvelle application tierce
            </p>
            <Input
              id="clientId"
              label='client_id (technique, ex. "planerz")'
              required
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            />
            <Input
              id="displayName"
              label='Nom affiché à l&apos;utilisateur (ex. "Planerz")'
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input
              id="iconUrl"
              label="URL de l'icône (affichée sur l'écran de consentement)"
              value={iconUrl}
              onChange={(e) => setIconUrl(e.target.value)}
            />
            <Input
              id="redirectUri"
              label="Redirect URI autorisée"
              hint="https://<domaine-planerz>/external/callback"
              required
              value={redirectUri}
              onChange={(e) => setRedirectUri(e.target.value)}
            />
            <Input
              id="scopesAllowed"
              label="Portées autorisées (séparées par des virgules)"
              hint="ex. gear.read"
              value={scopesAllowed}
              onChange={(e) => setScopesAllowed(e.target.value)}
            />
            <div className="flex justify-end gap-2.5">
              <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                Créer
              </Button>
            </div>
          </form>
        </div>
      )}

      {pendingSecret && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-[rgba(28,26,23,0.45)]">
          <div className="w-[90%] max-w-[420px] space-y-4 rounded-lg bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-lg)]">
            <p className="text-lg font-semibold text-[var(--text-primary)]">
              client_secret généré
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Ce secret ne sera plus jamais affiché. Copie-le maintenant et
              transmets-le à l&apos;équipe de l&apos;application tierce.
            </p>
            <p className="break-all rounded-md bg-[var(--cream-100)] p-3 font-mono text-sm text-[var(--text-primary)]">
              {pendingSecret.clientSecret}
            </p>
            <div className="flex justify-end gap-2.5">
              <Button
                variant="secondary"
                onClick={() =>
                  navigator.clipboard.writeText(pendingSecret.clientSecret)
                }
              >
                Copier
              </Button>
              <Button onClick={() => setPendingSecret(null)}>Fermer</Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette application ?"
        description={
          toDelete
            ? `"${toDelete.displayName}" ne pourra plus obtenir de nouveaux jetons. Les utilisateurs devront redonner leur consentement si elle est ré-enregistrée.`
            : undefined
        }
        confirmLabel="Supprimer"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
