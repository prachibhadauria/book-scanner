type StarRatingProps = {
  value: number | null;
  onChange?: (value: number) => void;
  size?: "xs" | "sm" | "md";
  label?: string;
};

export function StarRating({
  value,
  onChange,
  size = "md",
  label = "Your rating",
}: StarRatingProps) {
  const interactive = Boolean(onChange);
  const starClass =
    size === "xs" ? "text-xs" : size === "sm" ? "text-sm" : "text-base";
  const buttonPad = size === "xs" ? "px-0.5 py-0" : "px-0.5";

  return (
    <div className="space-y-0.5">
      {label && (
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
      )}
      <div
        className="flex items-center gap-0"
        role={interactive ? "group" : undefined}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = value != null && star <= value;
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => onChange?.(star)}
              className={`${starClass} ${buttonPad} leading-none transition ${
                interactive
                  ? "cursor-pointer hover:scale-105 disabled:cursor-default"
                  : "cursor-default"
              } ${filled ? "text-amber-500" : "text-slate-300"}`}
              aria-label={`${star} star${star > 1 ? "s" : ""}`}
            >
              ★
            </button>
          );
        })}
        {value != null && (
          <span className="ml-1.5 text-[10px] text-slate-500">{value}/5</span>
        )}
      </div>
    </div>
  );
}
