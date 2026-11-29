/**
 * The Now line. Displays live presence, or a placeholder when status is unavailable.
 * Takes no props and must not shift layout while it loads.
 */
export default function NowLine() {
  return (
    <p className="font-mono text-meta text-ink-muted">
      <span aria-hidden="true">●</span> Now: offline, probably asleep.
    </p>
  );
}
