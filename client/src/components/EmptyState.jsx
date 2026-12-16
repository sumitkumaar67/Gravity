function EmptyState({
  title = "Nothing here yet",
  message = "Check back soon for updates...",
}) {
  return (
    <div className="rounded-card border border-dashed border-slate-300 bg-surface px-4 py-8 text-center">
      <p className="text-base font-semibold text-slate-800">{title}</p>
      {message && <p className="mt-1 text-sm text-slate-600">{message}</p>}
    </div>
  );
}

export default EmptyState;
