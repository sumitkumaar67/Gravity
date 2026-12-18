import { Link, useLocation, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { getResources } from "../api/adminContentApi";
import { useChapters } from "../hooks/useChapters";
import Breadcrumbs from "../components/Breadcrumbs";
import CardGrid from "../components/CardGrid";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";

function findCachedContext(queryClient, subjectId) {
  const subjectQueries = queryClient.getQueriesData({
    queryKey: ["subjects"],
  });

  let matchedSubject = null;

  for (const [, subjects] of subjectQueries) {
    if (!Array.isArray(subjects)) continue;
    const found = subjects.find((item) => item._id === subjectId);
    if (found) {
      matchedSubject = found;
      break;
    }
  }

  const exams = queryClient.getQueryData(["exams"]);
  const matchedExam =
    matchedSubject && Array.isArray(exams)
      ? exams.find((item) => item._id === matchedSubject.exam) || null
      : null;

  return { subject: matchedSubject, exam: matchedExam };
}

function SubjectPage() {
  const { subjectId } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();

  const {
    data: chapters = [],
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useChapters(subjectId);

  const cached = findCachedContext(queryClient, subjectId);
  const subject = location.state?.subject || cached.subject;
  const exam = location.state?.exam || cached.exam;

  const breadcrumbItems = [{ label: "Exams", to: "/exams" }];
  if (exam?._id) {
    breadcrumbItems.push({ label: exam.name, to: `/exams/${exam._id}` });
  }
  breadcrumbItems.push({ label: subject?.name || "Chapters" });

  function prefetchResources(chapterId) {
    queryClient.prefetchQuery({
      queryKey: ["resources", chapterId],
      queryFn: () => getResources(chapterId),
      staleTime: 5 * 60 * 1000,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            {subject?.name || "Chapters"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Open a chapter to watch lectures, read notes, and practice
            exercises.
          </p>
        </div>

        {!isPending && isFetching && (
          <span className="text-xs font-medium text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      {isPending ? (
        <Loader label="Loading chapters..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message || "Unable to load chapters."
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
      ) : chapters.length === 0 ? (
        <EmptyState
          title="No chapters yet"
          message="Chapters for this subject haven't been added yet."
        />
      ) : (
        <CardGrid>
          {chapters.map((chapter, index) => (
            <Link
              key={chapter._id}
              to={`/chapters/${chapter._id}`}
              onMouseEnter={() => prefetchResources(chapter._id)}
              onFocus={() => prefetchResources(chapter._id)}
              className="flex flex-col justify-between rounded-card border border-slate-200 bg-surface p-5 transition hover:border-primary"
            >
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  Chapter {index + 1}
                </span>
                <h2 className="mt-1 text-lg font-semibold text-slate-900">
                  {chapter.title}
                </h2>
              </div>

              <span className="mt-4 text-sm font-semibold text-primary">
                Open chapter &rarr;
              </span>
            </Link>
          ))}
        </CardGrid>
      )}
    </div>
  );
}

export default SubjectPage;
