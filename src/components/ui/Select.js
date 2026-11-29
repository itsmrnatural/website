import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import { CaretDown, Check } from "@phosphor-icons/react";
import Icon from "./Icon";

export default function Select({
  value,
  onChange,
  options = [],
  label,
  leadingIcon,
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
          className="inline-flex items-center justify-between gap-2.5 h-10 px-3 rounded-control border border-rule-strong bg-surface text-body text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-fast w-full cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 min-w-0 truncate">
            {leadingIcon && <Icon as={leadingIcon} size={16} className="text-ink-muted" />}
            {selected?.icon && <Icon as={selected.icon} size={16} className="text-ink-muted" />}
            <span className="truncate">{selected?.label}</span>
          </span>
          <Icon as={CaretDown} size={14} className="text-ink-muted" />
        </ListboxButton>

        <ListboxOptions className="absolute right-0 mt-1.5 z-50 min-w-full w-52 rounded-control border border-rule bg-surface p-1 focus:outline-none">
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              className="group flex items-center justify-between gap-2 rounded-chip px-2.5 py-2 text-body text-ink-muted data-[focus]:bg-ink/10 data-[focus]:text-ink data-[selected]:text-ink data-[selected]:font-medium cursor-pointer select-none"
            >
              <span className="inline-flex items-center gap-2 truncate">
                {option.icon && <Icon as={option.icon} size={16} className="text-ink-muted" />}
                <span className="truncate">{option.label}</span>
              </span>
              <Icon
                as={Check}
                size={14}
                className="opacity-0 group-data-[selected]:opacity-100 text-ink"
              />
            </ListboxOption>
          ))}
        </ListboxOptions>
      </div>
    </Listbox>
  );
}
