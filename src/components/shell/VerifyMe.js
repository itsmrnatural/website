import { useEffect, useRef, useState } from "react";
import { ArrowSquareOut, Check, Copy, DownloadSimple } from "@phosphor-icons/react";
import { Button, Icon } from "@components/ui";
import { site } from "../../config/site";

/**
 * "Verify me": the GPG fingerprint with a copy button, plus the key download and keyserver
 * links. Everything comes from `site.gpg`. The copy button puts the compact fingerprint (no
 * spaces) on the clipboard, which is the form `gpg --recv-keys` expects.
 */
export default function VerifyMe({ titleId = "verify-me-title" }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.gpg.compactFingerprint);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the fingerprint is still selectable on screen.
    }
  };

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="text-lead font-semibold tracking-tight text-ink">
        Verify me
      </h2>
      <p className="mt-1 max-w-measure text-ink-muted">
        You can import my GPG key to verify my commits and encrypt messages to me.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="select-all break-all rounded-chip border border-rule bg-surface px-3 py-1.5 font-mono text-meta text-ink">
          {site.gpg.fingerprint}
        </span>
        <Button size="sm" label="Copy fingerprint" onClick={copy}>
          <Icon as={copied ? Check : Copy} size={16} />
          {copied ? "Copied" : "Copy"}
        </Button>
        <span role="status" className="sr-only">
          {copied ? "Fingerprint copied to clipboard" : ""}
        </span>
      </div>

      {/* -ml-3 cancels the ghost buttons' left padding so their text lines up with the content above */}
      <div className="-ml-3 mt-3 flex flex-wrap gap-x-2 gap-y-1">
        <Button variant="ghost" size="sm" href={site.gpg.keyPath} download>
          <Icon as={DownloadSimple} size={16} />
          Download key (.asc)
        </Button>
        <Button variant="ghost" size="sm" href={site.gpg.keyserverUrl} external>
          <Icon as={ArrowSquareOut} size={16} />
          View on keyserver
          <span className="sr-only"> (opens in a new tab)</span>
        </Button>
      </div>
    </section>
  );
}
