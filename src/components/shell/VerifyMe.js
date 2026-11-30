import { useEffect, useRef, useState } from "react";
import { ArrowSquareOut, Check, Copy, DownloadSimple } from "@phosphor-icons/react";
import { Button, Icon } from "@components/ui";
import { site } from "../../config/site";

const shortKeyId = site.gpg.compactFingerprint.slice(-16);

const importCommands = [
  "# import from GitHub",
  `curl ${site.gpg.keyUrl} | gpg --import`,
  "",
  "# or from the keyserver",
  `gpg --keyserver ${site.gpg.keyserver} --recv-keys ${shortKeyId}`,
].join("\n");

/**
 * "Verify me": the GPG fingerprint with a copy button, the import commands, and the key
 * download and keyserver links. Everything comes from `site.gpg`. The copy buttons put the
 * compact fingerprint (no spaces) and the shell snippet on the clipboard. The heading and
 * section framing belong to the page that renders it.
 */
export default function VerifyMe() {
  const [copied, setCopied] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(field);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard can be blocked; the text is still selectable on screen.
    }
  };

  return (
    <div>
      <p className="max-w-measure text-ink-muted">
        You can import my GPG key to verify my commits and encrypt messages to me.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="select-all break-all rounded-chip border border-rule bg-surface px-3 py-1.5 font-mono text-meta text-ink">
          {site.gpg.fingerprint}
        </span>
        <Button
          size="sm"
          label={copied === "fingerprint" ? "Copied fingerprint" : "Copy fingerprint"}
          onClick={() => copy(site.gpg.compactFingerprint, "fingerprint")}
        >
          <Icon as={copied === "fingerprint" ? Check : Copy} size={16} />
          {copied === "fingerprint" ? "Copied" : "Copy"}
        </Button>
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
        <Button
          variant="ghost"
          size="sm"
          label={copied === "commands" ? "Copied import commands" : "Copy import commands"}
          onClick={() => copy(importCommands, "commands")}
        >
          <Icon as={copied === "commands" ? Check : Copy} size={16} />
          {copied === "commands" ? "Copied" : "Copy import commands"}
        </Button>
      </div>

      <span role="status" className="sr-only">
        {copied === "fingerprint"
          ? "Fingerprint copied to clipboard"
          : copied === "commands"
          ? "Import commands copied to clipboard"
          : ""}
      </span>
    </div>
  );
}
