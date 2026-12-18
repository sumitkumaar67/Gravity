function ResourceCard({ resource, isSelected = false, onSelect }) {
  const isLecture = resource.type === "lecture";

  return (
    <div
      className={`flex flex-col justify-between gap-3 rounded-card border p-4 sm:flex-row sm:items-center ${
        isSelected
          ? "border-primary bg-blue-50/40"
          : "border-slate-200 bg-surface"
      }`}
    >
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          {resource.title}
        </h3>
        {resource.source && (
          <p className="mt-1 text-sm text-slate-600">
            Source: {resource.source}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {isLecture && onSelect && (
          <button
            type="button"
            onClick={() => onSelect(resource)}
            className={`rounded-btn px-4 py-2 text-sm font-semibold ${
              isSelected
                ? "bg-primary text-white"
                : "border border-primary text-primary hover:bg-blue-50"
            }`}
          >
            {isSelected ? "Playing" : "Watch"}
          </button>
        )}

        <a
          href={resource.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
        >
          {isLecture ? "Open on YouTube" : "Open Link"}
        </a>
      </div>
    </div>
  );
}

export default ResourceCard;
