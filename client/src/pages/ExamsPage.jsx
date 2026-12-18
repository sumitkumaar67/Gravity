import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { getSubjects } from "../api/adminContentApi";
import { useExams } from "../hooks/useExams";
import Breadcrumbs from "../components/Breadcrumbs";
import CardGrid from "../components/CardGrid";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";

function ExamsPage() {
  const queryClient = useQueryClient();
  const {
    data: exams = [],
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useExams();

  function prefetchSubjects(examId) {
    queryClient.prefetchQuery({
      queryKey: ["subjects", examId],
      queryFn: () => getSubjects(examId),
      staleTime: 5 * 60 * 1000,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs items={[{ label: "Exams" }]} />

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Exams
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Choose an exam to browse subjects, chapters, and study resources.
          </p>
        </div>

        {!isPending && isFetching && (
          <span className="text-xs font-medium text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      {isPending ? (
        <Loader label="Loading exams..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message || "Unable to load exams."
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
      ) : exams.length === 0 ? (
        <EmptyState
          title="No exams available yet"
          message="Exams added by the admin will appear here."
        />
      ) : (
        <CardGrid>
          {exams.map((exam) => (
            <Link
              key={exam._id}
              to={`/exams/${exam._id}`}
              onMouseEnter={() => prefetchSubjects(exam._id)}
              onFocus={() => prefetchSubjects(exam._id)}
              className="flex flex-col justify-between rounded-card border border-slate-200 bg-surface p-5 transition hover:border-primary"
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {exam.name}
                </h2>
                {exam.description && (
                  <p className="mt-2 text-sm text-slate-600">
                    {exam.description}
                  </p>
                )}
              </div>

              <span className="mt-4 text-sm font-semibold text-primary">
                View subjects &rarr;
              </span>
            </Link>
          ))}
        </CardGrid>
      )}
    </div>
  );
}

export default ExamsPage;
