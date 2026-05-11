type Props = {
  total: number;
  current: number;
};

export function ProgressDots({ total, current }: Props) {
  const MAX_VISIBLE = 12;
  const dots = Math.min(total, MAX_VISIBLE);

  return (
    <div className="flex items-center justify-center gap-1.5">
      {Array.from({ length: dots }, (_, i) => (
        <span
          key={i}
          className={`h-2 rounded-full transition-all duration-300 ${
            i < current
              ? 'w-2 bg-primary'
              : i === current
                ? 'w-4 bg-primary'
                : 'w-2 bg-border'
          }`}
        />
      ))}
      {total > MAX_VISIBLE && (
        <span className="ml-1 text-xs text-text-3">+{total - MAX_VISIBLE}</span>
      )}
    </div>
  );
}
