"use client";

export default function DashboardErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <h1 className="font-display text-2xl text-ink">Dashboard error</h1>
      <p className="font-body text-moss-500">{error.message}</p>
      <button
        onClick={reset}
        className="rounded-full bg-ink px-6 py-2.5 font-body text-sm text-paper hover:bg-moss-700"
      >
        Try again
      </button>
    </div>
  );
}
