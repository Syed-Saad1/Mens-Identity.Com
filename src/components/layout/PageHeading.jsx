export default function PageHeading({
  eyebrow,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <header
      className={`flex flex-col gap-4 border-b border-outline-variant pb-5 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold leading-tight tracking-[-0.035em] text-on-surface sm:text-[28px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-on-surface-variant">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </header>
  );
}
