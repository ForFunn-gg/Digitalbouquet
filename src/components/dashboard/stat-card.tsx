export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-moss-100 p-5">
      <p className="font-body text-xs uppercase tracking-wide text-moss-500">{label}</p>
      <p className="mt-2 font-display text-2xl text-ink">{value}</p>
      {hint && <p className="mt-1 font-body text-xs text-moss-500">{hint}</p>}
    </div>
  );
}
