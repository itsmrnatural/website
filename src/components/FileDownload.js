import { FileArrowDown } from "@phosphor-icons/react";
import Button from "./ui/Button";
import Icon from "./ui/Icon";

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
export default function FileDownload({ fileName, fileUrl, fileSize, description }) {
  return (
    <div className="my-6 flex flex-wrap items-center justify-between gap-4 rounded-control border border-rule bg-surface p-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Icon as={FileArrowDown} size={28} className="mt-0.5 text-ink-muted" />
        <div className="min-w-0">
          <h4 className="break-words font-medium text-ink">{fileName}</h4>
          {fileSize && (
            <span className="font-mono text-meta text-ink-muted tabular-nums">{fileSize}</span>
          )}
          {description && <p className="mt-1 max-w-measure text-body text-ink-muted">{description}</p>}
        </div>
      </div>
      <Button href={fileUrl} download variant="secondary">
        Download
      </Button>
    </div>
  );
}
