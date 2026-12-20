import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Menu as HeadlessMenu,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  MenuButton,
  MenuItem,
  MenuItems,
} from "@headlessui/react";
import { CaretDown, Check, DotsThree, MagnifyingGlass, X } from "@phosphor-icons/react";
import Icon from "./Icon";

export function Field({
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
    if (!enableShortcut) {
      return;
    }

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

const triggerClasses = {
  control:
    "inline-flex w-full items-center justify-between gap-2.5 h-10 px-3 rounded-control border border-rule-strong bg-surface text-body text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast cursor-pointer",
  ghost:
    "inline-flex items-center justify-between gap-2 h-6 px-2.5 rounded-chip border border-rule bg-transparent font-mono text-micro text-ink-muted hover:border-ink/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast cursor-pointer",
};

export function Select({
  value,
  onChange,
  options = [],
  label,
  prefix,
  leadingIcon,
  variant = "control",
  className = "",
}) {
  const selected = options.find((opt) => opt.value === value) || options[0];

  return (
    <Listbox value={value} onChange={onChange}>
      <div className={`relative ${className}`.trim()}>
        <ListboxButton
          // The name carries the current value too, so "Sort: Recently updated" is
          // announced instead of just "Sort" (and still contains the visible text).
          aria-label={label ? `${label}: ${selected?.label}` : undefined}
          className={triggerClasses[variant] || triggerClasses.control}
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            {prefix && <span>{prefix}</span>}
            {leadingIcon && <Icon as={leadingIcon} size={16} className="text-ink-muted" />}
            {selected?.icon && <Icon as={selected.icon} size={16} className="text-ink-muted" />}
            <span className={variant === "ghost" ? "truncate text-ink" : "truncate"}>
              {selected?.label}
            </span>
          </span>
          <Icon as={CaretDown} size={variant === "ghost" ? 12 : 14} className="text-ink-muted" />
        </ListboxButton>

        <ListboxOptions
          className={`absolute ${variant === "ghost" ? "left-0 sm:left-auto sm:right-0" : "right-0"} z-50 mt-1 w-full min-w-44 rounded-control border border-rule-strong bg-surface p-1 focus:outline-none`}
        >
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              className="group flex cursor-pointer select-none items-center justify-between gap-3 rounded-chip px-2.5 py-1.5 font-mono text-meta text-ink-muted data-[focus]:bg-ink/5 data-[focus]:text-ink data-[selected]:text-ink"
            >
              <span className="inline-flex min-w-0 items-center gap-2 truncate">
                {option.icon && <Icon as={option.icon} size={14} className="text-ink-muted" />}
                <span className="truncate">{option.label}</span>
              </span>
              <Icon
                as={Check}
                size={12}
                className="shrink-0 text-ink opacity-0 group-data-[selected]:opacity-100"
              />
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}

export function Menu({
  label = "Open menu",
  trigger,
  items = [],
  align = "right",
  className = "",
}) {
  return (
    <HeadlessMenu as="div" className={`relative inline-block ${className}`.trim()}>
      <MenuButton
        aria-label={label}
        className="inline-flex items-center justify-center gap-2 h-10 px-3 rounded-control border border-rule-strong bg-surface text-body text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast cursor-pointer"
      >
        {trigger || <Icon as={DotsThree} size={20} />}
      </MenuButton>

      <MenuItems
        className={`absolute ${align === "left" ? "left-0" : "right-0"} mt-1.5 z-50 min-w-44 w-max max-w-viewport rounded-control border border-rule bg-surface p-1 focus:outline-none`}
      >
        {items.map((item) => {
          const itemClasses =
            "flex w-full items-center gap-2.5 rounded-chip px-2.5 py-2 text-left text-body text-ink-muted data-[focus]:bg-ink/10 data-[focus]:text-ink transition-colors duration-fast cursor-pointer";

          return (
            <MenuItem key={item.label} disabled={item.disabled}>
              {item.href ? (
                item.external ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={itemClasses}
                  >
                    {item.icon && <Icon as={item.icon} size={16} />}
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <Link href={item.href} className={itemClasses}>
                    {item.icon && <Icon as={item.icon} size={16} />}
                    <span>{item.label}</span>
                  </Link>
                )
              ) : (
                <button type="button" onClick={item.onClick} className={itemClasses}>
                  {item.icon && <Icon as={item.icon} size={16} />}
                  <span>{item.label}</span>
                </button>
              )}
            </MenuItem>
          );
        })}
      </MenuItems>
    </HeadlessMenu>
  );
}
