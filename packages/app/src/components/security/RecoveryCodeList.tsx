import { Button, useToast } from "@ply64/ui";
import { en } from "../../strings/en";

export interface RecoveryCodeListProps {
  codes: string[];
}

function recoveryFileText(codes: string[]): string {
  return `${en.security.recoveryFileTitle}\n${en.security.recoveryFileNote}\n\n${codes.join("\n")}\n`;
}

/** Shows recovery codes once, with copy, download and print actions. */
export function RecoveryCodeList({ codes }: RecoveryCodeListProps) {
  const { toast } = useToast();

  function copyCodes() {
    const text = recoveryFileText(codes);
    if (!navigator.clipboard) return;
    void navigator.clipboard
      .writeText(text)
      .then(() => toast({ message: en.security.recoveryCopied, tone: "success" }))
      .catch(() => undefined);
  }

  function downloadCodes() {
    const blob = new Blob([recoveryFileText(codes)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ply64-recovery-codes.txt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-2 gap-1.5 rounded-[var(--radius)] border border-border bg-bg-2 p-3 font-mono text-sm text-text-1 select-all">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={copyCodes}>
          {en.security.recoveryCopy}
        </Button>
        <Button size="sm" variant="secondary" onClick={downloadCodes}>
          {en.security.recoveryDownload}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => window.print()}>
          {en.security.recoveryPrint}
        </Button>
      </div>
    </div>
  );
}
