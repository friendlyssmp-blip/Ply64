import { useEffect, useState } from "react";
import { Button, Card, useToast } from "@ply64/ui";
import { recoveryCodesRemaining } from "../../services/account";
import { generateAndStoreRecoveryCodes } from "../../services/mfa";
import { en } from "../../strings/en";
import { RecoveryCodeList } from "./RecoveryCodeList";

/** Shows remaining recovery codes and lets the user generate a new set. */
export function RecoveryCodesCard() {
  const { toast } = useToast();
  const [remaining, setRemaining] = useState<number | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void recoveryCodesRemaining().then((count) => {
      if (active) setRemaining(count);
    });
    return () => {
      active = false;
    };
  }, []);

  async function regenerate() {
    setError(null);
    setBusy(true);
    try {
      const generated = await generateAndStoreRecoveryCodes();
      setCodes(generated);
      setRemaining(generated.length);
      toast({ message: en.security.recoveryRegenerated, tone: "success" });
    } catch {
      setError(en.auth.errors.generic);
    }
    setBusy(false);
  }

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-bold">{en.security.recoveryTitle}</h2>
        <p className="mt-1 text-sm text-text-2">{en.security.recoveryIntro}</p>
        {remaining !== null ? (
          <p className="mt-1 text-sm font-semibold text-text-1">{en.security.recoveryRemaining(remaining)}</p>
        ) : null}
      </div>

      {codes ? (
        <>
          <RecoveryCodeList codes={codes} />
          <div>
            <Button size="sm" onClick={() => setCodes(null)}>
              {en.security.recoveryDone}
            </Button>
          </div>
        </>
      ) : (
        <div>
          <Button variant="secondary" onClick={() => void regenerate()} disabled={busy}>
            {en.security.recoveryRegenerate}
          </Button>
        </div>
      )}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </Card>
  );
}
