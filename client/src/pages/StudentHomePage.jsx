import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useRecentChapters } from "../hooks/useRecentChapters";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

function formatRelativeTime(dateString) {
  if (!dateString) return "";

  const seconds = Math.round((new Date(dateString) - Date.now()) / 1000);
  const absSeconds = Math.abs(seconds);

  if (absSeconds < 10) {
    return "just now";
  }

  if (absSeconds < 60) {
    return relativeFormatter.format(seconds, "second");
  }

  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) {
    return relativeFormatter.format(minutes, "minute");
  }

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return relativeFormatter.format(hours, "hour");
  }

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) {
    return relativeFormatter.format(days, "day");
  }

  const months = Math.round(days / 30);
  return relativeFormatter.format(months, "month");
}

function StudentHomePage() {
  const { user } = useAuth();
  const {
    data: recentChapters = [],
    isPending,
    isError,
    error,
    refetch,
  } = useRecentChapters(5);

  const latestChapter = recentChapters[0] || null;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const targetExamText =
    user?.exam && user.exam !== "None"
      ? `Target exam: ${user.exam}. Choose a subject to keep going.`
      : "Pick up right where you left off. Choose a subject to keep going.";

  return (
    <div>
      {/* Top header */}
      <section className="border-b border-[#04070e]/15 bg-cream py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.04em] text-primary sm:text-sm">
              Student dashboard
            </p>
            <h1 className="mt-3 text-4xl font-medium leading-[1.1] text-navy-alt sm:text-5xl lg:text-[3.5rem]">
              Hey {firstName}
            </h1>
          </div>

          <div>
            <p className="text-base leading-relaxed text-[#394256] md:text-lg">
              {targetExamText}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {latestChapter && (
                <Link
                  to={`/chapters/${latestChapter.chapterId}`}
                  className="inline-flex items-center gap-2 rounded-btn border border-[#04070e]/20 bg-white px-5 py-2.5 text-sm font-semibold text-navy-alt transition hover:border-primary/40 hover:text-primary"
                >
                  <span>Continue learning: {latestChapter.chapterTitle}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              )}

              <Link
                to="/exams"
                className="inline-flex items-center gap-2 rounded-btn bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3559cc]"
              >
                <span>Explore Exams</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent learning */}
      <section className="bg-cream py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.04em] text-primary sm:text-sm">
              Pick up where you left off
            </p>
            <h2 className="mt-2.5 text-3xl font-medium leading-[1.15] text-navy-alt sm:text-4xl">
              Recent Learning
            </h2>
            <p className="mt-2 text-base text-[#394256]">
              The chapters you opened most recently, ready to continue.
            </p>
          </div>

          <div className="mt-8">
            {isPending ? (
              <Loader label="Loading your recent chapters..." />
            ) : isError ? (
              <div className="rounded-card border border-red-200 bg-white p-4">
                <ErrorMessage
                  message={
                    error.response?.data?.message ||
                    "Unable to load recent chapters. Please try again."
                  }
                />
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-2 rounded-btn border border-[#04070e]/20 px-4 py-2 text-sm font-semibold text-navy-alt hover:border-primary hover:text-primary"
                >
                  Retry
                </button>
              </div>
            ) : recentChapters.length === 0 ? (
              <div className="space-y-4">
                <EmptyState
                  title="You haven't opened any chapter yet"
                  message="Explore exams and open a chapter to see your recent progress here."
                />
                <div className="text-center">
                  <Link
                    to="/exams"
                    className="inline-block rounded-btn bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3559cc]"
                  >
                    Explore Exams
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {recentChapters.map((item) => {
                  const details = [item.subjectName, item.examName]
                    .filter(Boolean)
                    .join(" · ");
                  const lastOpened = formatRelativeTime(item.lastOpenedAt);

                  return (
                    <Link
                      key={item.chapterId}
                      to={`/chapters/${item.chapterId}`}
                      className="group block rounded-card border border-[#04070e]/15 bg-white p-6 transition hover:border-primary hover:shadow-sm sm:p-7"
                    >
                      {details && (
                        <p className="text-xs font-semibold text-primary sm:text-sm">
                          {details}
                        </p>
                      )}

                      <h3 className="mt-1.5 text-2xl font-medium text-navy-alt transition group-hover:text-primary sm:text-[1.75rem]">
                        {item.chapterTitle}
                      </h3>

                      {lastOpened && (
                        <p className="mt-2 text-xs text-[#394256]/75 sm:text-sm">
                          Last opened {lastOpened}
                        </p>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default StudentHomePage;
