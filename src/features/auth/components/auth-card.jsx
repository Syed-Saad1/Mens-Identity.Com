export function AuthCard({
  title,
  description,
  children,
  notice,
  centered = false,
}) {
  return (
    <section className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface p-6 shadow-sm sm:p-8">
      {notice}

      <div className={centered ? "text-center" : ""}>
        <h1 className="text-2xl leading-8 font-semibold tracking-[-0.15px] text-on-surface">
          {title}
        </h1>

        {description && (
          <p className="mt-1 text-sm leading-5 text-on-surface-variant">
            {description}
          </p>
        )}
      </div>

      {children}
    </section>
  );
}
