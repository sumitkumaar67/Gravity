import { useState } from "react";
import { useNotices } from "../hooks/useNotices";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import Modal from "../components/Modal";

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function NoticesPage() {
  const [selectedNotice, setSelectedNotice] = useState(null);
  const {
    data: notices = [],
    isPending,
    isError,
    error,
    refetch,
  } = useNotices(50);

  return (
    <section className="bg-periwinkle py-16 lg:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.04em] text-primary-dark">
          Exam Updates
        </p>
        <h1 className="mt-3 text-4xl font-medium text-navy-alt md:text-5xl">
          All Notices
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#394256]">
          Every official announcement, schedule update, and platform notice in
          one place.
        </p>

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
                className="mt-2 rounded-btn border border-primary/20 px-4 py-2 text-sm font-semibold text-primary hover:border-primary/40"
              >
                Retry
              </button>
            </div>
          ) : notices.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No notices yet"
                message="New exam announcements and updates will appear here."
              />
            </div>
          ) : (
            notices.map((notice) => (
              <article
                key={notice._id}
                className="border-b border-[#04070e]/20 py-8 md:py-10"
              >
                <div className="grid items-center gap-6 md:grid-cols-12">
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

                  <div
                    className={
                      notice.image?.url ? "md:col-span-8" : "md:col-span-12"
                    }
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-btn bg-[#173698]/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.02em] text-primary-dark">
                        Announcement
                      </span>
                      <span className="text-sm text-[#394256]/80">
                        {formatDate(notice.createdAt)}
                      </span>
                    </div>

                    <h2 className="mt-3 text-2xl font-medium text-navy-alt md:text-3xl">
                      {notice.title}
                    </h2>

                    <p className="mt-2 max-w-3xl whitespace-pre-line text-base text-[#394256]">
                      {notice.message}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedNotice(notice)}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy-alt hover:text-primary"
                    >
                      Read full notice &rarr;
                    </button>
                  </div>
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

export default NoticesPage;
