import { Children, cloneElement, isValidElement, useEffect, useId, useMemo, useRef, useState } from "react";
import { CaretDown, CaretUp, Check, Copy } from "@phosphor-icons/react";
import Button from "./ui/Button";
import Icon from "./ui/Icon";

/** More lines than this start collapsed. The collapsed height (max-h-[10rem]) is 8 lines of 1.45 x 13px plus the 0.5rem top padding. */
const COLLAPSE_ABOVE = 15;

// Display names for the fence languages that are not simply upper-cased.
const languageNames = {
  javascript: "JavaScript",
  js: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  python: "Python",
  py: "Python",
  cpp: "C++",
  csharp: "C#",
  cs: "C#",
  html: "HTML",
  css: "CSS",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  xml: "XML",
  md: "Markdown",
  markdown: "Markdown",
  bash: "Bash",
  sh: "Shell",
  shell: "Shell",
  zsh: "Zsh",
  sql: "SQL",
  jsx: "JSX",
  tsx: "TSX",
  rust: "Rust",
  go: "Go",
  java: "Java",
  c: "C",
  diff: "Diff",
  plaintext: "Text",
  text: "Text",
};

const shellLanguages = new Set(["bash", "sh", "shell", "zsh", "console"]);

/**
 * Shell transcripts show a "$ " prompt (and "> " continuations). When a block contains
 * prompts, "Copy" puts only the commands on the clipboard, with prompts and output stripped,
 * so the result can be pasted straight into a terminal.
 */
function textForClipboard(code, language) {
  if (!shellLanguages.has(language.toLowerCase())) {
    return code;
  }
  const lines = code.split("\n");
  if (!lines.some((line) => /^\$[ \t]/.test(line))) {
    return code;
  }

  return lines
    .map((line) => line.match(/^[$>][ \t]+(.*)$/))
    .filter(Boolean)
    .map((match) => match[1])
    .join("\n");
}

/** The plain text of a rendered tree: what "Copy" puts on the clipboard. */
const textOf = (node) => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(textOf).join("");
  }
  if (isValidElement(node)) {
    return textOf(node.props.children);
  }
  return "";
};

/** Parses a fence's highlight meta ("2,4-6") into a set of 1-based line numbers. */
function parseHighlight(value) {
  const highlighted = new Set();
  for (const part of String(value).split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) {
      continue;
    }
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    for (let line = Math.min(start, end); line <= Math.max(start, end); line++) {
      highlighted.add(line);
    }
  }
  return highlighted;
}

/**
 * Splits the highlighted children into lines. A token that runs over several lines (a block
 * comment, a template string) is closed at the end of each line and reopened on the next, so
 * every line keeps its colour. Returns an array of lines; each line is an array of nodes.
 */
function splitLines(node) {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
      .split("\n")
      .map((part) => (part === "" ? [] : [part]));
  }

  if (Array.isArray(node)) {
    return node.reduce(
      (lines, child) => {
        const [first, ...rest] = splitLines(child);
        lines.at(-1).push(...first);
        lines.push(...rest);
        return lines;
      },
      [[]]
    );
  }

  if (isValidElement(node)) {
    return splitLines(node.props.children).map((line) =>
      line.length ? [cloneElement(node, { key: undefined }, ...line)] : []
    );
  }

  return [[]];
}

/**
 * A fenced code block in a post: a header bar (optional title on the left; language and copy
 * button on the right), line numbers, and a collapse for long listings. A title comes from the
 * fence, as in ```c title="partition.c" (see rehypeCodeTitle in src/lib/mdx.js); lines to
 * highlight come from ```c highlight="2,4-6" (see rehypeCodeHighlight). The tokens are
 * highlighted at build time by rehype-highlight (see pages/blog/[id].jsx), so no highlighter
 * ships to the browser; the colours are the --syn-* tokens, applied in prose.css.
 */
export default function CodeBlock({ children }) {
  const [status, setStatus] = useState("idle"); // idle | copied | failed
  const timer = useRef(null);
  const regionId = useId();

  const { codeString, language, lines, title, highlight } = useMemo(() => {
    const code = Children.toArray(children).find(isValidElement);
    const className = code?.props?.className || "";
    const match = className.match(/language-([\w-]+)/);
    const title = code?.props?.["data-title"] || "";
    const highlight = code?.props?.["data-highlight"] || "";

    const split = splitLines(code?.props?.children ?? "");
    // The source ends with a newline, which is not a line of its own.
    if (split.length > 1 && split.at(-1).length === 0) {
      split.pop();
    }

    return {
      codeString: textOf(code?.props?.children ?? "").replace(/\n$/, ""),
      language: match ? match[1] : "plaintext",
      lines: split,
      title,
      highlight,
    };
  }, [children]);

  const highlighted = useMemo(() => parseHighlight(highlight), [highlight]);

  const collapsible = lines.length > COLLAPSE_ABOVE;
  const [collapsed, setCollapsed] = useState(collapsible);
  const label = languageNames[language.toLowerCase()] || language.toUpperCase();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(textForClipboard(codeString, language));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <div className="code-block">
      <div className="flex items-center justify-between gap-3 border-b border-rule py-0.5 pl-3 pr-1.5">
        {title && <span className="min-w-0 truncate font-mono text-meta text-ink">{title}</span>}
        <div className="ml-auto flex shrink-0 items-center gap-1 [&>button]:h-7 [&>button]:px-2">
          <span className="font-mono text-meta lowercase text-ink-muted">{label}</span>
          <Button variant="ghost" size="sm" onClick={copy}>
            <Icon as={status === "copied" ? Check : Copy} size={14} />
            <span aria-live="polite">
              {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy"}
            </span>
            <span className="sr-only">
              {title ? `${title}, ${label} code` : `${label} code`}
            </span>
          </Button>
        </div>
      </div>

      {/* Focusable so the keyboard can scroll long lines. */}
      <div
        id={regionId}
        tabIndex={0}
        className={`overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
          collapsed ? "max-h-[10rem] overflow-y-hidden" : ""
        }`}
      >
        <pre>
          <code className={`hljs language-${language}`}>
            {lines.map((line, index) => (
              <span
                key={index}
                className={`code-line${highlighted.has(index + 1) ? " is-highlighted" : ""}`}
              >
                {line.map((part, i) => (isValidElement(part) ? cloneElement(part, { key: i }) : part))}
              </span>
            ))}
          </code>
        </pre>
      </div>

      {collapsible && (
        <div className="border-t border-rule [&>button]:h-7">
          <Button
            variant="ghost"
            size="sm"
            className="w-full rounded-none"
            aria-expanded={!collapsed}
            aria-controls={regionId}
            onClick={() => setCollapsed((value) => !value)}
          >
            <Icon as={collapsed ? CaretDown : CaretUp} size={14} />
            {collapsed ? `Show all ${lines.length} lines` : "Collapse"}
          </Button>
        </div>
      )}
    </div>
  );
}
