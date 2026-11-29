export default function Meta({ className = "", children, ...rest }) {
  return (
    <p
      className={`font-mono text-meta text-ink-muted tabular-nums ${className}`.trim()}
      {...rest}
    >
      {children}
    </p>
  );
}
