import { useEffect, useRef } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import Icon from "./Icon";

export default function Field({
  value,
  onChange,
  onClear,
  placeholder = "Search…",
  label,
  id,
  icon = MagnifyingGlass,
  shortcut = "Ctrl /",
  enableShortcut = false,
  inputRef: externalRef,
  className = "",
  ...rest
}) {
  const internalRef = useRef(null);
  const inputRef = externalRef || internalRef;

  useEffect(() => {
    if (!enableShortcut) return;

    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "/") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, inputRef]);

  return (
    <div className={`w-full ${className}`.trim()}>
      {label && (
        <label htmlFor={id} className="block font-mono text-meta text-ink-muted mb-1.5">
          {label}
        </label>
      )}
      {/* The ring sits on the wrapper, not the bare input, so the whole control reads as focused. */}
      <div className="flex items-center gap-2.5 h-10 px-3 rounded-control border border-rule-strong bg-surface focus-within:border-ink has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent transition-colors duration-fast">
        {icon && <Icon as={icon} size={16} className="text-ink-muted" />}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          // A visible label wins; otherwise the placeholder names the input. Pass aria-label to override.
          aria-label={label ? undefined : placeholder}
          aria-keyshortcuts={enableShortcut ? "Control+/" : undefined}
          className="w-full bg-transparent text-body text-ink placeholder:text-ink-muted focus:outline-none"
          {...rest}
        />
        {value && onClear ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="inline-flex items-center justify-center w-6 h-6 rounded-chip text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Icon as={X} size={14} />
          </button>
        ) : enableShortcut && shortcut ? (
          <kbd className="hidden sm:inline-flex items-center shrink-0 rounded-chip border border-rule px-1.5 py-0.5 font-mono text-meta text-ink-muted">
            {shortcut}
          </kbd>
        ) : null}
      </div>
    </div>
  );
}
