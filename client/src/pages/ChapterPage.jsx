import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useChapter } from "../hooks/useChapter";
import { useResources } from "../hooks/useResources";
import Breadcrumbs from "../components/Breadcrumbs";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import ResourceCard from "../components/ResourceCard";
import Tabs from "../components/Tabs";
import VideoPlayer from "../components/VideoPlayer";

function ChapterPage() {
  const { chapterId } = useParams();
  const [activeTab, setActiveTab] = useState("lecture");
  const [selectedLectureId, setSelectedLectureId] = useState(null);

  const chapterQuery = useChapter(chapterId);
  const resourcesQuery = useResources(chapterId);

  const resources = resourcesQuery.data;

  const { lectures, notes, exercises } = useMemo(() => {
    const items = resources ?? [];
    return {
      lectures: items.filter((item) => item.type === "lecture"),
      notes: items.filter((item) => item.type === "note"),
      exercises: items.filter((item) => item.type === "exercise"),
    };
  }, [resources]);

  const activeLecture =
    lectures.find((item) => item._id === selectedLectureId) ||
    lectures[0] ||
    null;

  const chapter = chapterQuery.data;
  const subject = chapter?.subject;
  const exam = subject?.exam;

  const breadcrumbItems = [{ label: "Exams", to: "/exams" }];
  if (exam?._id) {
    breadcrumbItems.push({ label: exam.name, to: `/exams/${exam._id}` });
  }
  if (subject?._id) {
    breadcrumbItems.push({
      label: subject.name,
      to: `/subjects/${subject._id}`,
      state: { subject, exam },
    });
  }
  breadcrumbItems.push({ label: chapter?.title || "Chapter" });

  const tabs = [
    { id: "lecture", label: "Lectures", count: lectures.length },
    { id: "note", label: "Notes", count: notes.length },
    { id: "exercise", label: "Exercises", count: exercises.length },
  ];

  if (chapterQuery.isPending) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Loader label="Loading chapter..." />
      </div>
    );
  }

  if (chapterQuery.isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs items={[{ label: "Exams", to: "/exams" }, { label: "Chapter" }]} />
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              chapterQuery.error.response?.data?.message ||
              "Unable to load chapter."
            }
          />
          <button
            type="button"
            onClick={() => chapterQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const subtitle = [subject?.name, exam?.name].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={breadcrumbItems} />

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            {chapter.title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          )}
        </div>

        {(chapterQuery.isFetching ||
          (!resourcesQuery.isPending && resourcesQuery.isFetching)) && (
          <span className="text-xs font-medium text-slate-500">
            Refreshing...
          </span>
        )}
      </div>

      {resourcesQuery.isPending ? (
        <Loader label="Loading chapter resources..." />
      ) : resourcesQuery.isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              resourcesQuery.error.response?.data?.message ||
              "Unable to load resources."
            }
          />
          <button
            type="button"
            onClick={() => resourcesQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === "lecture" && (
            <div className="space-y-5">
              {lectures.length === 0 ? (
                <EmptyState
                  title="No lectures yet"
                  message="Video lectures for this chapter will appear here."
                />
              ) : (
                <>
                  {activeLecture && (
                    <div className="space-y-3">
                      <VideoPlayer
                        url={activeLecture.url}
                        title={activeLecture.title}
                      />
                      <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                          {activeLecture.title}
                        </h2>
                        {activeLecture.source && (
                          <p className="text-sm text-slate-600">
                            Source: {activeLecture.source}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-3">
                    {lectures.map((lecture) => (
                      <ResourceCard
                        key={lecture._id}
                        resource={lecture}
                        isSelected={activeLecture?._id === lecture._id}
                        onSelect={(item) => setSelectedLectureId(item._id)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "note" && (
            <div className="flex flex-col gap-3">
              {notes.length === 0 ? (
                <EmptyState
                  title="No notes yet"
                  message="Notes for this chapter will appear here."
                />
              ) : (
                notes.map((note) => (
                  <ResourceCard key={note._id} resource={note} />
                ))
              )}
            </div>
          )}

          {activeTab === "exercise" && (
            <div className="flex flex-col gap-3">
              {exercises.length === 0 ? (
                <EmptyState
                  title="No exercises yet"
                  message="Practice exercises for this chapter will appear here."
                />
              ) : (
                exercises.map((exercise) => (
                  <ResourceCard key={exercise._id} resource={exercise} />
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ChapterPage;
