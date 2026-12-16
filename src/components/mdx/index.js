import { useId, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, CaretDown, FileArrowDown } from "@phosphor-icons/react";
import CodeBlock from "../CodeBlock";
import Button from "../ui/Button";
import Icon from "../ui/Icon";

/**
 * Tables scroll inside their own box, so a wide one never widens the page. The box is
 * focusable so the keyboard can scroll it.
 */
function Table(props) {
  return (
    <div className="table-wrap" tabIndex={0}>
      <table {...props} />
    </div>
  );
}

/**
 * Responsive image for MDX posts. Pass a path under public/ plus the image's intrinsic
 * dimensions, so next/image can reserve space and build a srcset:
 *
 *   <PostImage src="/blog/my-post/shot.png" width={1600} height={900}
 *              alt="What the screenshot shows" caption="Optional caption" />
 *
 * Remote hosts must be added to images.remotePatterns in next.config.mjs.
 */
export function PostImage({
  src,
  alt = "",
  width,
  height,
  caption,
  priority = false,
  className = "",
}) {
  return (
    <figure className={className}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes="(min-width: 768px) 48rem, 100vw"
        className="h-auto w-full"
      />
      {caption && (
        <figcaption className="mt-1 font-mono text-meta text-ink-muted">{caption}</figcaption>
      )}
    </figure>
  );
}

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
function Note({ label = "Note", children }) {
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

/**
 * FileDownload widget for blog posts: a file name, optional size and description,
 * and a download link.
 * @param {Object} props - Component props
 * @param {string} props.fileName - Name of the file
 * @param {string} props.fileUrl - URL to download the file
 * @param {string} [props.fileSize] - Size of the file (e.g., "2.4 MB")
 * @param {string} [props.description] - Optional description of the file
 * @returns {JSX.Element} File download widget
 */
function FileDownload({ fileName, fileUrl, fileSize, description }) {
  return (
    <div className="my-6 flex flex-wrap items-center justify-between gap-4 rounded-control border border-rule bg-surface p-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Icon as={FileArrowDown} size={28} className="mt-0.5 text-ink-muted" />
        <div className="min-w-0">
          <h4 className="break-words font-medium text-ink">{fileName}</h4>
          {fileSize && (
            <span className="font-mono text-meta text-ink-muted tabular-nums">{fileSize}</span>
          )}
          {description && (
            <p className="mt-1 max-w-measure text-body text-ink-muted">{description}</p>
          )}
        </div>
      </div>
      <Button href={fileUrl} download variant="secondary">
        Download
      </Button>
    </div>
  );
}

function PostLink({ children, ...props }) {
  if (props["data-footnote-backref"] !== undefined) {
    return (
      <a {...props}>
        <Icon as={ArrowUpRight} size={12} />
      </a>
    );
  }

  return <a {...props}>{children}</a>;
}

/**
 * Components available to MDX posts. Links, lists, headings and the rest are plain elements,
 * styled by `.post-body` in prose.css.
 *
 * In a post:  <Note>an aside</Note>   and   <FileDownload fileName="..." fileUrl="..." />
 */
export const mdxComponents = {
  // The post header owns the page's h1, so a "# Title" inside a post is an h2.
  h1: (props) => <h2 {...props} />,
  a: PostLink,
  pre: CodeBlock,
  table: Table,
  PostImage,
  Note,
  FileDownload,
};
