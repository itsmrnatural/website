import { usePresence } from "../lib/presence";

const statusWords = {
  online: "online",
  idle: "idle",
  dnd: "do not disturb",
  offline: "offline",
};

/** Three bars that bounce while a track plays (CSS in globals.css, off under reduced motion). */
function Equalizer({ playing }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-3 shrink-0 items-end gap-0.5 ${playing ? "is-playing" : ""}`.trim()}
    >
      <span className="eq-bar block h-full w-0.5 rounded-full bg-accent" />
      <span className="eq-bar block h-full w-0.5 rounded-full bg-accent" />
      <span className="eq-bar block h-full w-0.5 rounded-full bg-accent" />
    </span>
  );
}

/** Status dot: filled accent when online, a hollow ring otherwise. The words carry the meaning. */
function Dot({ live }) {
  return (
    <span
      aria-hidden="true"
      className={`size-2 shrink-0 rounded-full ${live ? "bg-accent" : "border border-ink-muted"}`}
    />
  );
}

/**
 * Presentational Now line, used by /kit to show every state without the network.
 * The row is always one line tall, so nothing moves when the live data arrives.
 */
export function NowLineView({ presence }) {
  const row = "flex h-6 min-w-0 items-center gap-2 font-mono text-meta text-ink-muted";

  if (presence.status === "loading") {
    // Reserve the line; show nothing until we know (or give up and show the offline joke).
    return <p aria-hidden="true" className={`${row} invisible`}>Now</p>;
  }

  if (presence.status === "ready" && presence.spotify) {
    const { song, artist, url } = presence.spotify;
    const title = artist ? `${song} by ${artist}` : song;
    return (
      <p className={row}>
        <Equalizer playing />
        <span className="relative min-w-0 truncate" title={title}>
          Listening to{" "}
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
            >
              {song}
            </a>
          ) : (
            <span className="text-ink">{song}</span>
          )}
          {artist ? ` by ${artist}` : ""}
          {url && <span className="sr-only"> (opens Spotify in a new tab)</span>}
        </span>
      </p>
    );
  }

  if (presence.status === "ready" && presence.discordStatus !== "offline") {
    return (
      <p className={row}>
        <Dot live={presence.discordStatus === "online"} />
        <span className="min-w-0 truncate">
          Now: {statusWords[presence.discordStatus]}, nothing playing.
        </span>
      </p>
    );
  }

  return (
    <p className={row}>
      <Dot live={false} />
      <span className="min-w-0 truncate">Now: offline, probably asleep.</span>
    </p>
  );
}

/**
 * The Now line: the current Spotify track, or the offline joke state.
 * Takes no props and is self-contained. It never throws and never shifts layout:
 * if Lanyard is blocked or slow it settles on the offline line.
 */
export default function NowLine() {
  const presence = usePresence();
  return <NowLineView presence={presence} />;
}
