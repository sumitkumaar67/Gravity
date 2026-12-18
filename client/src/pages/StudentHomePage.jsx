import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { getRecentChapters } from "../api/recentApi";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import NoticeBox from "../components/NoticeBox";

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

function formatRelativeTime(dateString) {
  if (!dateString) return "";

  const seconds = Math.round((new Date(dateString) - Date.now()) / 1000);
  const absSeconds = Math.abs(seconds);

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
  } = useQuery({
    queryKey: ["recentChapters"],
    queryFn: () => getRecentChapters(5),
  });

  const latestChapter = recentChapters[0] || null;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const targetExam =
    user?.exam && user.exam !== "None"
      ? `Target exam: ${user.exam}`
      : "Pick up right where you left off.";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Greeting header */}
      <section className="rounded-card border border-slate-200 bg-surface p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
              Hey {firstName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{targetExam}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {latestChapter && (
              <Link
                to={`/chapters/${latestChapter.chapterId}`}
                className="rounded-btn border border-primary px-4 py-2.5 text-center text-sm font-semibold text-primary hover:bg-blue-50"
              >
                Continue learning: {latestChapter.chapterTitle}
              </Link>
            )}

            <Link
              to="/exams"
              className="rounded-btn bg-primary px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Explore Exams
            </Link>
          </div>
        </div>
      </section>

      {/* Main content: Recent learning (left/wider) + Notices (right) */}
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Recent Learning
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Your last 5 opened chapters.
            </p>
          </div>

          {isPending ? (
            <Loader label="Loading your recent chapters..." />
          ) : isError ? (
            <div className="rounded-card border border-red-200 bg-surface p-4">
              <ErrorMessage
                message={
                  error.response?.data?.message ||
                  "Unable to load recent chapters. Please try again."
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
          ) : recentChapters.length === 0 ? (
            <div className="space-y-4">
              <EmptyState
                title="You haven't opened any chapter yet"
                message="Explore exams and open a chapter to see your recent progress here."
              />
              <div className="text-center">
                <Link
                  to="/exams"
                  className="inline-block rounded-btn bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  Explore Exams
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recentChapters.map((item) => {
                const details = [item.subjectName, item.examName]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <Link
                    key={item.chapterId}
                    to={`/chapters/${item.chapterId}`}
                    className="flex flex-col justify-between gap-2 rounded-card border border-slate-200 bg-surface p-4 transition hover:border-primary sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {item.chapterTitle}
                      </h3>
                      {details && (
                        <p className="mt-1 text-sm text-slate-600">{details}</p>
                      )}
                    </div>

                    <span className="text-xs font-medium text-slate-500">
                      {formatRelativeTime(item.lastOpenedAt)}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <aside className="lg:col-span-1">
          <NoticeBox compact />
        </aside>
      </div>
    </div>
  );
}

export default StudentHomePage;
