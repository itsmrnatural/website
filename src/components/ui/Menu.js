import Link from "next/link";
import { Menu as HeadlessMenu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { DotsThree } from "@phosphor-icons/react";
import Icon from "./Icon";

export default function Menu({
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
        className={`absolute ${align === "left" ? "left-0" : "right-0"} mt-1.5 z-50 min-w-44 w-max max-w-[calc(100vw-2rem)] rounded-control border border-rule bg-surface p-1 focus:outline-none`}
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
