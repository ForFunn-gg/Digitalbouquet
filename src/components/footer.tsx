export function Footer() {
  return (
    <footer className="mt-20 border-t border-moss-100 bg-moss-900 text-moss-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-10 font-body text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-lg text-paper">FloraSync</p>
        <p className="text-moss-300">
          Bouquets cut, wrapped, and tracked the same way — online or at the counter.
        </p>
        <p className="text-moss-300">&copy; {new Date().getFullYear()} FloraSync.</p>
      </div>
    </footer>
  );
}
  