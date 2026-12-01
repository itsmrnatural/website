import { useId, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import Icon from "../ui/Icon";

/**
 * A sidenote for blog posts, used in MDX as <Note>text</Note> on its own line.
 *
 * From xl up it floats into the left margin beside the paragraph that follows it (see
 * `.post-note` in prose.css). Below xl there is no margin, so it sits inline as a small
 * disclosure: collapsed to its label, opened with a button.
 *
 * @param {Object} props
 * @param {string} [props.label] - Text of the disclosure button below xl
 */
export default function Note({ label = "Note", children }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <aside className="post-note border-l-2 border-rule pl-3 text-meta text-ink-muted xl:border-l-0 xl:border-t xl:pl-0 xl:pt-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-6 items-center gap-1.5 font-mono text-meta text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent xl:hidden"
      >
        <span>{label}</span>
        <Icon as={CaretDown} size={12} className={open ? "rotate-180" : ""} />
      </button>
      <div id={id} className={`${open ? "block" : "hidden"} pt-1 xl:block xl:pt-0`}>
        {children}
      </div>
    </aside>
  );
}
