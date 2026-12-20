import { useEffect, useState } from "react";
import { Button, Card, Modal, Skeleton, useToast } from "@ply64/ui";
import { formatDateTime } from "../../lib/formatDate";
import { describeUserAgent } from "../../services/device";
import { clearTrustedToken } from "../../services/mfa";
import {
  listMySessions,
  revokeMySession,
  revokeTrustedDevices,
  type SessionRow,
} from "../../services/account";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

/** Lists active auth sessions with per-session and global sign-out. */
export function SessionsCard() {
  const signOut = useAuthStore((state) => state.signOut);
  const { toast } = useToast();
  const [sessions, setSessions] = useState<SessionRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busyAll, setBusyAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void listMySessions()
      .then((rows) => {
        if (active) {
          setSessions(rows);
          setError(null);
        }
      })
      .catch(() => {
        if (active) setError(en.security.sessionsUnavailable);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function revoke(id: string) {
    setBusyId(id);
    const ok = await revokeMySession(id);
    if (ok) {
      toast({ message: en.security.sessionRevoked, tone: "info" });
      setReloadKey((key) => key + 1);
    }
    setBusyId(null);
  }

  async function signOutEverywhere() {
    setBusyAll(true);
    await revokeTrustedDevices().catch(() => 0);
    clearTrustedToken();
    setConfirmOpen(false);
    toast({ message: en.security.signedOutEverywhere, tone: "info" });
    await signOut("global");
    setBusyAll(false);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{en.security.sessionsTitle}</h2>
        <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(true)}>
          {en.security.signOutEverywhere}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      {sessions === null && !error ? <Skeleton className="h-16" aria-hidden="true" /> : null}

      {sessions && sessions.length === 0 ? (
        <p className="text-sm text-text-2">{en.security.sessionsEmpty}</p>
      ) : null}

      {sessions && sessions.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border">
          {sessions.map((session) => {
            const info = describeUserAgent(session.user_agent);
            return (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-[10rem] flex-1">
                  <p className="text-sm font-semibold text-text-1">
                    {info.device} · {info.os}
                    {session.is_current ? (
                      <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-contrast">
                        {en.security.sessionCurrent}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-text-2">{formatDateTime(session.updated_at)}</p>
                </div>
                {session.is_current ? (
                  <Button variant="ghost" size="sm" onClick={() => void signOut("local")}>
                    {en.security.sessionSignOut}
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" disabled={busyId === session.id} onClick={() => void revoke(session.id)}>
                    {en.security.sessionSignOut}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={en.security.signOutEverywhere}
        closeLabel={en.common.close}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              {en.common.cancel}
            </Button>
            <Button variant="danger" disabled={busyAll} onClick={() => void signOutEverywhere()}>
              {en.security.signOutEverywhere}
            </Button>
          </>
        }
      >
        <p className="text-sm">{en.security.signOutEverywhereQuestion}</p>
      </Modal>
    </Card>
  );
}
