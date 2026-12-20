import { Modal } from "@ply64/ui";
import { MfaChallengeForm } from "./MfaChallengeForm";
import { en } from "../../strings/en";

export interface FreshMfaDialogProps {
  open: boolean;
  onClose: () => void;
  onVerified?: () => void;
}

/** Modal that asks for a fresh TOTP code before a sensitive action. */
export function FreshMfaDialog({ open, onClose, onVerified }: FreshMfaDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={en.auth.mfa.freshTitle} closeLabel={en.common.close} size="sm">
      <p className="mb-4 text-sm">{en.auth.mfa.freshPrompt}</p>
      <MfaChallengeForm
        mode="fresh"
        onVerified={() => {
          onVerified?.();
          onClose();
        }}
      />
    </Modal>
  );
}
