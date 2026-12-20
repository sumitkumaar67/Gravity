import { useState } from "react";
import { useNotices } from "../hooks/useNotices";
import Loader from "./Loader";
import ErrorMessage from "./ErrorMessage";
import EmptyState from "./EmptyState";
import Modal from "./Modal";

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString();
}

function shortenText(text, maxLength = 120) {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

function NoticeBox({ compact = false }) {
  const [selectedNotice, setSelectedNotice] = useState(null);

  const {
    data: notices = [],
    isPending,
    isError,
    error,
    refetch,
  } = useNotices(5);

  return (
    <section
      id="notices"
      className={compact ? "" : "mx-auto max-w-6xl px-4 py-10"}
    >
      <div className={compact ? "mb-4" : "mb-6"}>
        <h2
          className={
            compact
              ? "text-xl font-bold text-slate-900"
              : "text-2xl font-bold text-slate-900"
          }
        >
          Latest Notices
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Stay updated with exam announcements and important updates.
        </p>
      </div>

      {isPending ? (
        <Loader label="Loading notices..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message || "Unable to load notices right now."
            }
          />
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : notices.length === 0 ? (
        <EmptyState
          title="No notices yet"
          message="New announcements will appear here."
        />
      ) : (
        <div
          className={
            compact
              ? "flex flex-col gap-3"
              : "grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          }
        >
          {notices.map((notice) => (
            <button
              key={notice._id}
              type="button"
              onClick={() => setSelectedNotice(notice)}
              className="flex flex-col rounded-card border border-slate-200 bg-surface p-4 text-left transition hover:border-primary"
            >
              {notice.image?.url && (
                <img
                  src={notice.image.url}
                  alt={notice.title}
                  className="mb-3 h-40 w-full rounded-btn object-cover"
                />
              )}

              <span className="text-xs font-medium text-slate-500">
                {formatDate(notice.createdAt)}
              </span>

              <h3 className="mt-1 text-base font-semibold text-slate-900">
                {notice.title}
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                {shortenText(notice.message)}
              </p>

              <span className="mt-3 text-xs font-semibold text-primary">
                Read more
              </span>
            </button>
          ))}
        </div>
      )}

      {selectedNotice && (
        <Modal
          title={selectedNotice.title}
          onClose={() => setSelectedNotice(null)}
        >
          <p className="mb-3 text-xs font-medium text-slate-500">
            Posted on {formatDate(selectedNotice.createdAt)}
          </p>

          {selectedNotice.image?.url && (
            <img
              src={selectedNotice.image.url}
              alt={selectedNotice.title}
              className="mb-4 max-h-64 w-full rounded-btn object-cover"
            />
          )}

          <p className="whitespace-pre-line text-sm text-slate-700">
            {selectedNotice.message}
          </p>
        </Modal>
      )}
    </section>
  );
}

export default NoticeBox;