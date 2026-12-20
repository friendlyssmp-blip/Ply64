import { useEffect, useState } from "react";
import { Button, Card, useToast } from "@ply64/ui";
import { formatDate, formatDateTime } from "../../lib/formatDate";
import { listTrustedDevices, revokeTrustedDevices, type TrustedDeviceRow } from "../../services/account";
import { clearTrustedToken } from "../../services/mfa";
import { useAuthStore } from "../../stores/authStore";
import { en } from "../../strings/en";

/** Lists trusted devices for 30-day 2FA recall and lets the user forget them. */
export function TrustedDevicesCard() {
  const refresh = useAuthStore((state) => state.refresh);
  const { toast } = useToast();
  const [devices, setDevices] = useState<TrustedDeviceRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void listTrustedDevices()
      .then((rows) => {
        if (active) setDevices(rows);
      })
      .catch(() => {
        if (active) setDevices([]);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function forgetAll() {
    setBusy(true);
    await revokeTrustedDevices().catch(() => 0);
    clearTrustedToken();
    toast({ message: en.security.devicesRevoked, tone: "info" });
    setReloadKey((key) => key + 1);
    await refresh();
    setBusy(false);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{en.security.devicesTitle}</h2>
        {devices && devices.length > 0 ? (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => void forgetAll()}>
            {en.security.devicesRevoke}
          </Button>
        ) : null}
      </div>

      {devices && devices.length === 0 ? (
        <p className="text-sm text-text-2">{en.security.devicesEmpty}</p>
      ) : null}

      {devices && devices.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border">
          {devices.map((device) => (
            <li key={device.id} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
              <p className="text-sm font-semibold text-text-1">
                {device.device || "Browser"} · {device.os || "Unknown OS"}
              </p>
              <p className="text-xs text-text-2">
                {device.last_used_at ? `${en.security.deviceLastUsed(formatDateTime(device.last_used_at))} · ` : ""}
                {en.security.deviceExpires(formatDate(device.expires_at))}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
