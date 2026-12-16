function Loader({ label = "Loading..." }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-8 text-sm text-slate-600"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-primary"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}

export default Loader;