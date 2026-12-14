import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createChapter,
  createExam,
  createResource,
  createSubject,
  deleteChapter,
  deleteExam,
  deleteResource,
  deleteSubject,
  getChapters,
  getExams,
  getResources,
  getSubjects,
  updateChapter,
  updateExam,
  updateResource,
  updateSubject,
} from "../../api/adminContentApi";
import ConfirmDialog from "../../components/ConfirmDialog";
import ContentFormModal from "../../components/ContentFormModal";
import ContentList from "../../components/ContentList";
import SuccessMessage from "../../components/SuccessMessage";

const LEVEL_FIELDS = {
  exam: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "order", label: "Order", type: "number", min: 0 },
  ],
  subject: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "order", label: "Order", type: "number", min: 0 },
  ],
  chapter: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "order", label: "Order", type: "number", min: 0 },
  ],
  resource: [
    {
      name: "type",
      label: "Type",
      type: "select",
      required: true,
      options: [
        { value: "lecture", label: "Lecture (YouTube HTTPS)" },
        { value: "note", label: "Note (HTTPS)" },
        { value: "exercise", label: "Exercise (HTTPS)" },
      ],
    },
    { name: "title", label: "Title", type: "text", required: true },
    {
      name: "url",
      label: "URL",
      type: "url",
      required: true,
      placeholder: "https://...",
    },
    {
      name: "source",
      label: "Source",
      type: "text",
      placeholder: "Optional source name",
    },
    { name: "order", label: "Order", type: "number", min: 0 },
  ],
};

function getInitialValues(level, item = null) {
  if (level === "exam") {
    return {
      name: item?.name ?? "",
      description: item?.description ?? "",
      order: item?.order ?? 0,
    };
  }

  if (level === "subject") {
    return {
      name: item?.name ?? "",
      order: item?.order ?? 0,
    };
  }

  if (level === "chapter") {
    return {
      title: item?.title ?? "",
      order: item?.order ?? 0,
    };
  }

  return {
    type: item?.type ?? "lecture",
    title: item?.title ?? "",
    url: item?.url ?? "",
    source: item?.source ?? "",
    order: item?.order ?? 0,
  };
}

function ContentManagerPage() {
  const queryClient = useQueryClient();

  const [selectedExamId, setSelectedExamId] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [selectedChapterId, setSelectedChapterId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [formState, setFormState] = useState(null);
  const [deleteState, setDeleteState] = useState(null);

  const examsQuery = useQuery({
    queryKey: ["exams"],
    queryFn: getExams,
  });

  const subjectsQuery = useQuery({
    queryKey: ["subjects", selectedExamId],
    queryFn: () => getSubjects(selectedExamId),
    enabled: Boolean(selectedExamId),
  });

  const chaptersQuery = useQuery({
    queryKey: ["chapters", selectedSubjectId],
    queryFn: () => getChapters(selectedSubjectId),
    enabled: Boolean(selectedSubjectId),
  });

  const resourcesQuery = useQuery({
    queryKey: ["resources", selectedChapterId],
    queryFn: () => getResources(selectedChapterId),
    enabled: Boolean(selectedChapterId),
  });

  const exams = examsQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];
  const chapters = chaptersQuery.data ?? [];
  const resources = resourcesQuery.data ?? [];

  const selectedExam = exams.find((exam) => exam._id === selectedExamId) || null;
  const selectedSubject =
    subjects.find((subject) => subject._id === selectedSubjectId) || null;
  const selectedChapter =
    chapters.find((chapter) => chapter._id === selectedChapterId) || null;

  function getQueryKeyForLevel(level) {
    if (level === "exam") return ["exams"];
    if (level === "subject") return ["subjects", selectedExamId];
    if (level === "chapter") return ["chapters", selectedSubjectId];
    return ["resources", selectedChapterId];
  }

  const saveMutation = useMutation({
    mutationFn: ({ mode, level, itemId, values }) => {
      const order = Number(values.order || 0);

      if (level === "exam") {
        const payload = {
          name: values.name,
          description: values.description,
          order,
        };
        return mode === "create"
          ? createExam(payload)
          : updateExam(itemId, payload);
      }

      if (level === "subject") {
        const payload = {
          name: values.name,
          exam: selectedExamId,
          order,
        };
        return mode === "create"
          ? createSubject(payload)
          : updateSubject(itemId, payload);
      }

      if (level === "chapter") {
        const payload = {
          title: values.title,
          subject: selectedSubjectId,
          order,
        };
        return mode === "create"
          ? createChapter(payload)
          : updateChapter(itemId, payload);
      }

      const payload = {
        type: values.type,
        title: values.title,
        url: values.url,
        source: values.source,
        order,
      };
      return mode === "create"
        ? createResource(selectedChapterId, payload)
        : updateResource(itemId, payload);
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: getQueryKeyForLevel(variables.level),
      });
      setSuccessMessage(response.data?.message || "Saved successfully.");
      setFormState(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: ({ level, item }) => {
      if (level === "exam") return deleteExam(item._id);
      if (level === "subject") return deleteSubject(item._id);
      if (level === "chapter") return deleteChapter(item._id);
      return deleteResource(item._id);
    },
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: getQueryKeyForLevel(variables.level),
      });
      setSuccessMessage(response.data?.message || "Deleted successfully.");
      setDeleteState(null);
    },
  });

  function openCreateForm(level) {
    saveMutation.reset();
    setSuccessMessage("");
    setFormState({
      mode: "create",
      level,
      itemId: null,
      values: getInitialValues(level),
    });
  }

  function openEditForm(level, item) {
    saveMutation.reset();
    setSuccessMessage("");
    setFormState({
      mode: "edit",
      level,
      itemId: item._id,
      values: getInitialValues(level, item),
    });
  }

  function openDeleteDialog(level, item) {
    deleteMutation.reset();
    setSuccessMessage("");
    setDeleteState({ level, item });
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setFormState((current) => ({
      ...current,
      values: {
        ...current.values,
        [name]: value,
      },
    }));
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!formState) return;
    saveMutation.mutate(formState);
  }

  let currentListProps;

  if (!selectedExamId) {
    currentListProps = {
      title: "Exams",
      addLabel: "Add exam",
      items: exams,
      isLoading: examsQuery.isPending,
      errorMessage: examsQuery.isError
        ? examsQuery.error.response?.data?.message || "Unable to load exams."
        : "",
      emptyMessage: "No exams yet. Add your first exam.",
      getTitle: (exam) => exam.name,
      getSubtitle: (exam) =>
        exam.description
          ? `${exam.description} (Order: ${exam.order ?? 0})`
          : `Order: ${exam.order ?? 0}`,
      onAdd: () => openCreateForm("exam"),
      onOpen: (exam) => {
        setSuccessMessage("");
        setSelectedExamId(exam._id);
        setSelectedSubjectId(null);
        setSelectedChapterId(null);
      },
      onEdit: (exam) => openEditForm("exam", exam),
      onDelete: (exam) => openDeleteDialog("exam", exam),
    };
  } else if (!selectedSubjectId) {
    currentListProps = {
      title: `Subjects in ${selectedExam?.name || "Exam"}`,
      addLabel: "Add subject",
      items: subjects,
      isLoading: subjectsQuery.isPending,
      errorMessage: subjectsQuery.isError
        ? subjectsQuery.error.response?.data?.message ||
          "Unable to load subjects."
        : "",
      emptyMessage: "No subjects yet. Add a subject for this exam.",
      getTitle: (subject) => subject.name,
      getSubtitle: (subject) => `Order: ${subject.order ?? 0}`,
      onAdd: () => openCreateForm("subject"),
      onOpen: (subject) => {
        setSuccessMessage("");
        setSelectedSubjectId(subject._id);
        setSelectedChapterId(null);
      },
      onEdit: (subject) => openEditForm("subject", subject),
      onDelete: (subject) => openDeleteDialog("subject", subject),
    };
  } else if (!selectedChapterId) {
    currentListProps = {
      title: `Chapters in ${selectedSubject?.name || "Subject"}`,
      addLabel: "Add chapter",
      items: chapters,
      isLoading: chaptersQuery.isPending,
      errorMessage: chaptersQuery.isError
        ? chaptersQuery.error.response?.data?.message ||
          "Unable to load chapters."
        : "",
      emptyMessage: "No chapters yet. Add a chapter for this subject.",
      getTitle: (chapter) => chapter.title,
      getSubtitle: (chapter) => `Order: ${chapter.order ?? 0}`,
      onAdd: () => openCreateForm("chapter"),
      onOpen: (chapter) => {
        setSuccessMessage("");
        setSelectedChapterId(chapter._id);
      },
      onEdit: (chapter) => openEditForm("chapter", chapter),
      onDelete: (chapter) => openDeleteDialog("chapter", chapter),
    };
  } else {
    currentListProps = {
      title: `Resources in ${selectedChapter?.title || "Chapter"}`,
      addLabel: "Add resource",
      items: resources,
      isLoading: resourcesQuery.isPending,
      errorMessage: resourcesQuery.isError
        ? resourcesQuery.error.response?.data?.message ||
          "Unable to load resources."
        : "",
      emptyMessage: "No resources yet. Add a lecture, note, or exercise.",
      getTitle: (resource) => `[${resource.type}] ${resource.title}`,
      getSubtitle: (resource) =>
        resource.source
          ? `Source: ${resource.source} · Order: ${resource.order ?? 0}`
          : `Order: ${resource.order ?? 0}`,
      getLink: (resource) => resource.url,
      onAdd: () => openCreateForm("resource"),
      onEdit: (resource) => openEditForm("resource", resource),
      onDelete: (resource) => openDeleteDialog("resource", resource),
    };
  }

  const formTitle = formState
    ? `${formState.mode === "create" ? "Add" : "Edit"} ${formState.level}`
    : "";

  const deleteName =
    deleteState?.item?.name || deleteState?.item?.title || "this item";

  return (
    <section className="content-manager">
      <h1>Content Manager</h1>

      <nav className="breadcrumbs" aria-label="Content hierarchy">
        <button
          type="button"
          className="link-button"
          onClick={() => {
            setSelectedExamId(null);
            setSelectedSubjectId(null);
            setSelectedChapterId(null);
          }}
        >
          Exams
        </button>

        {selectedExamId && (
          <>
            <span>/</span>
            <button
              type="button"
              className="link-button"
              onClick={() => {
                setSelectedSubjectId(null);
                setSelectedChapterId(null);
              }}
            >
              {selectedExam?.name || "Exam"}
            </button>
          </>
        )}

        {selectedSubjectId && (
          <>
            <span>/</span>
            <button
              type="button"
              className="link-button"
              onClick={() => setSelectedChapterId(null)}
            >
              {selectedSubject?.name || "Subject"}
            </button>
          </>
        )}

        {selectedChapterId && (
          <>
            <span>/</span>
            <span>{selectedChapter?.title || "Chapter"}</span>
          </>
        )}
      </nav>

      <SuccessMessage message={successMessage} />

      <ContentList {...currentListProps} />

      {formState && (
        <ContentFormModal
          title={formTitle}
          fields={LEVEL_FIELDS[formState.level]}
          values={formState.values}
          submitLabel={formState.mode === "create" ? "Create" : "Save changes"}
          isSaving={saveMutation.isPending}
          errorMessage={
            saveMutation.isError
              ? saveMutation.error.response?.data?.message ||
                "Unable to save changes."
              : ""
          }
          onChange={handleFormChange}
          onSubmit={handleFormSubmit}
          onClose={() => {
            saveMutation.reset();
            setFormState(null);
          }}
        />
      )}

      {deleteState && (
        <ConfirmDialog
          title={`Delete ${deleteState.level}`}
          message={`Are you sure you want to delete "${deleteName}"?`}
          errorMessage={
            deleteMutation.isError
              ? deleteMutation.error.response?.data?.message ||
                "Unable to delete item."
              : ""
          }
          isDeleting={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteState)}
          onCancel={() => {
            deleteMutation.reset();
            setDeleteState(null);
          }}
        />
      )}
    </section>
  );
}

export default ContentManagerPage;
