import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { CaretDown, Check } from "@phosphor-icons/react";
import Icon from "./Icon";

const triggerClasses = {
  control:
    "inline-flex w-full items-center justify-between gap-2.5 h-10 px-3 rounded-control border border-rule-strong bg-surface text-body text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast cursor-pointer",
  ghost:
    "inline-flex items-center justify-between gap-2 h-6 px-2.5 rounded-chip border border-rule bg-transparent font-mono text-micro text-ink-muted hover:border-ink/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast cursor-pointer",
};

export default function Select({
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
