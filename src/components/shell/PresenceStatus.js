import { usePresence } from "../../lib/presence";

const labels = {
  online: "online",
  idle: "idle",
  dnd: "do not disturb",
  offline: "offline",
};

/**
 * Presentational Discord status: a small dot plus a word, never colour alone. Online is a
 * filled accent dot; every other state is a hollow ring. The row keeps its height while
 * loading or when Lanyard is unreachable, and shows nothing then rather than a guess.
 */
export function PresenceStatusView({ presence }) {
  const known = presence.status === "ready";

  return (
    <span className="inline-flex h-6 items-center gap-2 text-meta text-ink-muted">
      {known && (
        <>
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full ${
              presence.discordStatus === "online" ? "bg-accent" : "border border-ink-muted"
            }`}
          />
          <span>Discord: {labels[presence.discordStatus]}</span>
        </>
      )}
    </span>
  );
}

/** Live Discord status for the footer. */
export default function PresenceStatus() {
  const presence = usePresence();
  return <PresenceStatusView presence={presence} />;
}
