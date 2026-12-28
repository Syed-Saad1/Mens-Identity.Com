export default function BrandMark({
  size = "md",
  inverse = false,
  showName = true,
  nameClassName = "",
}) {
  const scale = {
    sm: "size-8 text-base",
    md: "size-9 text-lg",
    lg: "size-11 text-xl",
  }[size];

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-lg font-extrabold tracking-[-0.08em] ${scale} ${inverse ? "bg-white text-primary" : "bg-primary text-white"}`}
      >
        P
      </span>
      {showName && (
        <span
          className={`text-xl font-bold tracking-[-0.06em] ${inverse ? "text-white" : "text-primary"} ${nameClassName}`}
        >
          Product
        </span>
      )}
    </span>
  );
}
