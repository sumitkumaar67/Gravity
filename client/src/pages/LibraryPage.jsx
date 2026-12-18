import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "../hooks/useDebounce";
import { useLibraryItems } from "../hooks/useLibraryItems";
import { useLibraryTags } from "../hooks/useLibraryTags";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";

const ACRONYMS = {
  jee: "JEE",
  cee: "CEE",
  ioe: "IOE",
  neet: "NEET",
  pyq: "PYQ",
  pyqs: "PYQs",
  mcq: "MCQ",
  mcqs: "MCQs",
  ncert: "NCERT",
  pdf: "PDF",
};

function formatTag(tag) {
  return tag
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS[lower]) return ACRONYMS[lower];
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const tag = searchParams.get("tag") || "";
  const urlQuery = searchParams.get("q") || "";
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 400);

  // Sync input when URL query changes externally (e.g. Back/Forward navigation).
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchInput(urlQuery);
  }

  useEffect(() => {
    if (debouncedSearch !== searchInput) return;

    const trimmed = debouncedSearch.trim();
    if (trimmed === urlQuery) return;

    const params = {};
    if (tag) params.tag = tag;
    if (trimmed) params.q = trimmed;
    setSearchParams(params);
  }, [debouncedSearch, searchInput, tag, urlQuery, setSearchParams]);

  const tagsQuery = useLibraryTags();
  const itemsQuery = useLibraryItems({
    tag,
    q: urlQuery,
    page,
    limit: 10,
  });

  const tags = tagsQuery.data ?? [];
  const items = itemsQuery.data?.data ?? [];
  const pagination = itemsQuery.data?.pagination ?? {
    page: 1,
    totalPages: 1,
    total: 0,
    hasNextPage: false,
  };

  function handleSelectTag(nextTag) {
    const trimmed = searchInput.trim();
    const resolvedTag = tag === nextTag ? "" : nextTag;

    const params = {};
    if (resolvedTag) params.tag = resolvedTag;
    if (trimmed) params.q = trimmed;
    setSearchParams(params);
  }

  function handlePageChange(nextPage) {
    const params = {};
    if (tag) params.tag = tag;
    if (urlQuery) params.q = urlQuery;
    if (nextPage > 1) params.page = String(nextPage);
    setSearchParams(params);
  }

  function handleClearFilters() {
    setSearchInput("");
    setSearchParams({});
  }

  const hasFilters = Boolean(tag || urlQuery);
  const activeFilterLabel = urlQuery || (tag ? formatTag(tag) : "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse PYQs, reference books, and study PDFs by category or search.
          </p>
        </div>

        {!itemsQuery.isPending && itemsQuery.isFetching && (
          <span className="text-xs font-medium text-slate-500">
            Updating...
          </span>
        )}
      </div>

      {/* Category cards */}
      <section className="mb-8" aria-label="Library categories">
        {tagsQuery.isPending ? (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-card border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : tagsQuery.isError ? (
          <div className="rounded-card border border-red-200 bg-surface p-4">
            <ErrorMessage
              message={
                tagsQuery.error.response?.data?.message ||
                "Unable to load categories."
              }
            />
            <button
              type="button"
              onClick={() => tagsQuery.refetch()}
              className="mt-2 rounded-btn border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <button
              type="button"
              onClick={() => handleSelectTag("")}
              className={`rounded-card border p-4 text-left transition ${
                !tag
                  ? "border-primary bg-blue-50/50"
                  : "border-slate-200 bg-surface hover:border-primary"
              }`}
            >
              <p className="font-semibold text-slate-900">All Items</p>
              <p className="mt-1 text-xs text-slate-600">
                Browse all materials
              </p>
            </button>

            {tags.map((item) => {
              const isSelected = tag === item.tag;

              return (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => handleSelectTag(item.tag)}
                  className={`rounded-card border p-4 text-left transition ${
                    isSelected
                      ? "border-primary bg-blue-50/50"
                      : "border-slate-200 bg-surface hover:border-primary"
                  }`}
                >
                  <p className="font-semibold text-slate-900">
                    {formatTag(item.tag)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {item.count} {item.count === 1 ? "item" : "items"}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Search bar + clear filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search library items (e.g. jee pyqs, physics)..."
          aria-label="Search library items"
          className="w-full rounded-btn border border-slate-300 bg-surface px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-primary"
        />

        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="shrink-0 rounded-btn border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Item list */}
      {itemsQuery.isPending ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-card border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : itemsQuery.isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              itemsQuery.error.response?.data?.message ||
              "Unable to load library items."
            }
          />
          <button
            type="button"
            onClick={() => itemsQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title={
              hasFilters
                ? `No items match "${activeFilterLabel}"`
                : "No library items yet"
            }
            message={
              hasFilters
                ? "Try a different keyword or clear the active filters."
                : "Library materials added by mentors or admins will appear here."
            }
          />
          {hasFilters && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-btn border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div
            className={`flex flex-col gap-4 transition-opacity ${
              itemsQuery.isPlaceholderData ? "opacity-70" : "opacity-100"
            }`}
          >
            {items.map((item) => (
              <article
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-card border border-slate-200 bg-surface p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {item.title}
                  </h2>

                  {item.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {item.description}
                    </p>
                  )}

                  {Array.isArray(item.tags) && item.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.tags.map((itemTag) => (
                        <button
                          key={itemTag}
                          type="button"
                          onClick={() => handleSelectTag(itemTag)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                            tag === itemTag
                              ? "bg-primary text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {formatTag(itemTag)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-btn bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  Open / Download
                </a>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">
              <p className="text-sm text-slate-600">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} items)
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || itemsQuery.isFetching}
                  className="rounded-btn border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={!pagination.hasNextPage || itemsQuery.isFetching}
                  className="rounded-btn border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default LibraryPage;
