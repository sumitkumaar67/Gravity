import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { getChapters } from "../api/adminContentApi";
import { useExams } from "../hooks/useExams";
import { useSubjects } from "../hooks/useSubjects";
import Breadcrumbs from "../components/Breadcrumbs";
import CardGrid from "../components/CardGrid";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";

function ExamPage() {
  const { examId } = useParams();
  const queryClient = useQueryClient();

  const { data: exams = [] } = useExams();
  const {
    data: subjects = [],
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  } = useSubjects(examId);

  const currentExam = exams.find((exam) => exam._id === examId) || null;

  function prefetchChapters(subjectId) {
    queryClient.prefetchQuery({
      queryKey: ["chapters", subjectId],
      queryFn: () => getChapters(subjectId),
      staleTime: 5 * 60 * 1000,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumbs
        items={[
          { label: "Exams", to: "/exams" },
          { label: currentExam?.name || "Subjects" },
        ]}
      />

      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            {currentExam?.name || "Subjects"}
          </h1>
          {currentExam?.description ? (
            <p className="mt-1 text-sm text-slate-600">
              {currentExam.description}
            </p>
          ) : (
            <p className="mt-1 text-sm text-slate-600">
              Select a subject to view its chapters.
            </p>
          )}
        </div>

        {!isPending && isFetching && (
          <span className="text-xs font-medium text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      {isPending ? (
        <Loader label="Loading subjects..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message || "Unable to load subjects."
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
      ) : subjects.length === 0 ? (
        <EmptyState
          title="No subjects yet"
          message="Subjects for this exam haven't been added yet."
        />
      ) : (
        <CardGrid>
          {subjects.map((subject) => (
            <Link
              key={subject._id}
              to={`/subjects/${subject._id}`}
              state={{ exam: currentExam, subject }}
              onMouseEnter={() => prefetchChapters(subject._id)}
              onFocus={() => prefetchChapters(subject._id)}
              className="flex flex-col justify-between rounded-card border border-slate-200 bg-surface p-5 transition hover:border-primary"
            >
              <h2 className="text-lg font-semibold text-slate-900">
                {subject.name}
              </h2>

              <span className="mt-4 text-sm font-semibold text-primary">
                View chapters &rarr;
              </span>
            </Link>
          ))}
        </CardGrid>
      )}
    </div>
  );
}

export default ExamPage;
