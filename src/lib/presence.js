import { useSyncExternalStore } from "react";
import { discordUserId } from "../config/site";

/**
 * Discord presence from the public Lanyard REST API, shared by every component that asks.
 *
 * One store, one request at a time: the first subscriber starts polling, the last one stops
 * it, and a hidden tab does not poll. Failures never throw into React. A first failure
 * (or a request slower than TIMEOUT_MS) resolves to `{ status: "unavailable" }`; after that
 * the store backs off, and a later success replaces it. Data we already have is kept through
 * a short outage rather than flipping the page back to "offline".
 *
 * Shape: { status: "loading" | "ready" | "unavailable",
 *          discordStatus: "online" | "idle" | "dnd" | "offline",
 *          spotify: { song, artist, url } | null }
 */
const ENDPOINT = `https://api.lanyard.rest/v1/users/${discordUserId}`;
const POLL_MS = 60_000;
const MAX_BACKOFF_MS = 5 * 60_000;
const TIMEOUT_MS = 6_000;
const STALE_AFTER_FAILURES = 3;

const LOADING = { status: "loading", discordStatus: "offline", spotify: null };
const UNAVAILABLE = { status: "unavailable", discordStatus: "offline", spotify: null };

let state = LOADING;
let failures = 0;
let lastLoadedAt = null; // null until the first successful load
let timer = null;
let controller = null;
const listeners = new Set();

const text = (value) => (typeof value === "string" ? value.trim() : "");

/** Turns a Lanyard payload into the store's shape, tolerating missing fields. */
function parse(data) {
  const discordStatus = ["online", "idle", "dnd"].includes(data?.discord_status)
    ? data.discord_status
    : "offline";

  const track = data?.listening_to_spotify ? data.spotify : null;
  const song = text(track?.song);
  const spotify = song
    ? {
        song,
        artist: text(track.artist).replaceAll(";", ","),
        url: track.track_id ? `https://open.spotify.com/track/${encodeURIComponent(track.track_id)}` : null,
      }
    : null;

  return { status: "ready", discordStatus, spotify };
}

function emit(next) {
  state = next;
  listeners.forEach((notify) => notify());
}

function schedule() {
  clearTimeout(timer);
  timer = null;
  if (listeners.size === 0 || document.hidden) return;
  const delay = failures === 0 ? POLL_MS : Math.min(POLL_MS * 2 ** failures, MAX_BACKOFF_MS);
  timer = setTimeout(load, delay);
}

async function load() {
  if (listeners.size === 0) return;

  controller?.abort();
  const request = new AbortController();
  controller = request;
  const timeout = setTimeout(() => request.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(ENDPOINT, { signal: request.signal });
    if (!response.ok) throw new Error(`Lanyard responded ${response.status}`);
    const body = await response.json();
    if (!body?.success) throw new Error("Lanyard reported failure");

    failures = 0;
    lastLoadedAt = Date.now();
    emit(parse(body.data));
  } catch {
    // Aborted because the last subscriber left: not a failure.
    if (listeners.size === 0) return;
    failures += 1;
    if (state.status === "loading" || failures >= STALE_AFTER_FAILURES) emit(UNAVAILABLE);
  } finally {
    clearTimeout(timeout);
    if (controller === request) controller = null;
    schedule();
  }
}

function onVisibilityChange() {
  if (document.hidden) {
    clearTimeout(timer);
    timer = null;
  } else if (listeners.size > 0 && (lastLoadedAt === null || Date.now() - lastLoadedAt >= POLL_MS)) {
    load();
  } else {
    schedule();
  }
}

function subscribe(onChange) {
  listeners.add(onChange);

  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) load();
  }

  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0) {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearTimeout(timer);
      timer = null;
      controller?.abort();
      controller = null;
    }
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => LOADING;

/** Exposed for the hook below; not part of the public API. */
export const presenceStore = { subscribe, getSnapshot, getServerSnapshot };

/** Current Discord presence. Safe to call from any number of components. */
export function usePresence() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
