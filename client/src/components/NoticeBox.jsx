import { useState } from "react";
import { Link } from "react-router-dom";
import { useNotices } from "../hooks/useNotices";
import Loader from "./Loader";
import ErrorMessage from "./ErrorMessage";
import EmptyState from "./EmptyState";
import Modal from "./Modal";

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortenText(text, maxLength = 150) {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

function NoticeBox({ compact = false }) {
  const [selectedNotice, setSelectedNotice] = useState(null);
  const limit = compact ? 5 : 3;

  const {
    data: notices = [],
    isPending,
    isError,
    error,
    refetch,
  } = useNotices(limit);

  if (compact) {
    return (
      <section id="notices">
        <div className="mb-4">
          <h2 className="text-xl font-medium text-navy-alt">Latest Notices</h2>
          <p className="mt-1 text-sm text-[#394256]">
            Stay updated with exam announcements and important updates.
          </p>
        </div>

        {isPending ? (
          <Loader label="Loading notices..." />
        ) : isError ? (
          <div className="rounded-card border border-red-200 bg-surface p-4">
            <ErrorMessage
              message={
                error.response?.data?.message ||
                "Unable to load notices right now."
              }
            />
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 rounded-btn border border-primary/20 px-4 py-2 text-sm font-semibold text-primary"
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
          <div className="flex flex-col gap-3">
            {notices.map((notice) => (
              <button
                key={notice._id}
                type="button"
                onClick={() => setSelectedNotice(notice)}
                className="flex flex-col rounded-card border border-[#04070e]/15 bg-surface p-4 text-left transition hover:border-primary"
              >
                {notice.image?.url && (
                  <img
                    src={notice.image.url}
                    alt={notice.title}
                    className="mb-3 h-36 w-full rounded-btn object-cover"
                  />
                )}

                <span className="text-xs font-medium text-[#394256]/70">
                  {formatDate(notice.createdAt)}
                </span>

                <h3 className="mt-1 font-serif text-lg font-medium text-navy-alt">
                  {notice.title}
                </h3>

                <p className="mt-1.5 text-sm text-[#394256]">
                  {shortenText(notice.message, 110)}
                </p>

                <span className="mt-3 text-xs font-semibold text-primary">
                  Read full notice &rarr;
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
            <p className="mb-3 text-xs font-medium text-[#394256]/75">
              Posted on {formatDate(selectedNotice.createdAt)}
            </p>

            {selectedNotice.image?.url && (
              <img
                src={selectedNotice.image.url}
                alt={selectedNotice.title}
                className="mb-4 max-h-64 w-full rounded-lg object-cover"
              />
            )}

            <p className="whitespace-pre-line text-sm text-[#394256]">
              {selectedNotice.message}
            </p>
          </Modal>
        )}
      </section>
    );
  }

  return (
    <section id="notices" className="bg-periwinkle pb-20 pt-10 lg:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Header row */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.02em] text-primary-dark">
              Exam Updates
            </p>
            <h2 className="mt-3 text-4xl font-medium text-navy-alt md:text-[3.25rem] md:leading-[1.1]">
              Latest Notices
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#394256] md:text-lg">
              Stay updated with exam announcements and important updates.
            </p>
          </div>

          <Link
            to="/notices"
            className="self-start rounded-btn border border-primary/20 px-5 py-3 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-white/40 md:self-auto"
          >
            View all notices
          </Link>
        </div>

        {/* Notice rows */}
        <div className="mt-10 border-t border-[#04070e]/20">
          {isPending ? (
            <Loader label="Loading notices..." />
          ) : isError ? (
            <div className="mt-6 rounded-card border border-red-200 bg-white p-4">
              <ErrorMessage
                message={
                  error.response?.data?.message ||
                  "Unable to load notices right now."
                }
              />
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-2 rounded-btn border border-primary/20 px-4 py-2 text-sm font-semibold text-primary"
              >
                Retry
              </button>
            </div>
          ) : notices.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No notices yet"
                message="New announcements will appear here."
              />
            </div>
          ) : (
            notices.map((notice) => (
              <article
                key={notice._id}
                className="border-b border-[#04070e]/20 py-8 lg:py-10"
              >
                <div className="grid items-center gap-6 md:grid-cols-12">
                  <div
                    className={
                      notice.image?.url ? "md:col-span-8" : "md:col-span-12"
                    }
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-btn bg-[#173698]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-primary-dark">
                        Exam Update
                      </span>
                      <span className="text-sm text-[#394256]/80">
                        {formatDate(notice.createdAt)}
                      </span>
                    </div>

                    <h3 className="mt-3 max-w-3xl text-2xl font-medium text-navy-alt md:text-[2rem] md:leading-[1.2]">
                      {notice.title}
                    </h3>

                    <p className="mt-2 max-w-2xl text-base text-[#394256]">
                      {shortenText(notice.message, 180)}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedNotice(notice)}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-alt transition hover:text-primary"
                    >
                      Read full notice &rarr;
                    </button>
                  </div>

                  {notice.image?.url && (
                    <div className="md:col-span-4">
                      <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[#04070e]/15 bg-white">
                        <img
                          src={notice.image.url}
                          alt={notice.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {selectedNotice && (
        <Modal
          title={selectedNotice.title}
          onClose={() => setSelectedNotice(null)}
        >
          <p className="mb-3 text-xs font-medium text-[#394256]/75">
            Posted on {formatDate(selectedNotice.createdAt)}
          </p>

          {selectedNotice.image?.url && (
            <img
              src={selectedNotice.image.url}
              alt={selectedNotice.title}
              className="mb-4 max-h-64 w-full rounded-lg object-cover"
            />
          )}

          <p className="whitespace-pre-line text-sm text-[#394256]">
            {selectedNotice.message}
          </p>
        </Modal>
      )}
    </section>
  );
}

export default NoticeBox;
