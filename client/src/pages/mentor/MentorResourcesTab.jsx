import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../hooks/useAuth";
import {
  createResource,
  deleteResource,
  updateResource,
} from "../../api/adminContentApi";
import { useChapters } from "../../hooks/useChapters";
import { useExams } from "../../hooks/useExams";
import { useResources } from "../../hooks/useResources";
import { useSubjects } from "../../hooks/useSubjects";
import ConfirmDialog from "../../components/ConfirmDialog";
import ContentFormModal from "../../components/ContentFormModal";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";

const RESOURCE_FIELDS = [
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
  { name: "source", label: "Source", type: "text", placeholder: "Optional" },
  { name: "order", label: "Order", type: "number", min: 0 },
];

const EMPTY_RESOURCE = {
  type: "lecture",
  title: "",
  url: "",
  source: "",
  order: 0,
};

function MentorResourcesTab() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [examId, setExamId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [newResource, setNewResource] = useState(EMPTY_RESOURCE);
  const [editingResource, setEditingResource] = useState(null);
  const [resourceToDelete, setResourceToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const examsQuery = useExams();
  const subjectsQuery = useSubjects(examId);
  const chaptersQuery = useChapters(subjectId);
  const resourcesQuery = useResources(chapterId);

  const createMutation = useMutation({
    mutationFn: (payload) => createResource(chapterId, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["resources", chapterId] });
      setNewResource(EMPTY_RESOURCE);
      setSuccessMessage(response.data?.message || "Resource added.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateResource(id, payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["resources", chapterId] });
      setEditingResource(null);
      setSuccessMessage(response.data?.message || "Resource updated.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteResource,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["resources", chapterId] });
      setResourceToDelete(null);
      setSuccessMessage(response.data?.message || "Resource deleted.");
    },
  });

  const exams = examsQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];
  const chapters = chaptersQuery.data ?? [];
  const resources = resourcesQuery.data ?? [];

  function handleExamChange(event) {
    setExamId(event.target.value);
    setSubjectId("");
    setChapterId("");
    setSuccessMessage("");
  }

  function handleSubjectChange(event) {
    setSubjectId(event.target.value);
    setChapterId("");
    setSuccessMessage("");
  }

  function handleAddSubmit(event) {
    event.preventDefault();
    if (!chapterId) return;
    setSuccessMessage("");
    createMutation.reset();

    createMutation.mutate({
      type: newResource.type,
      title: newResource.title.trim(),
      url: newResource.url.trim(),
      source: newResource.source.trim(),
      order: Number(newResource.order || 0),
    });
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    if (!editingResource) return;
    setSuccessMessage("");

    updateMutation.mutate({
      id: editingResource._id,
      payload: {
        type: editingResource.values.type,
        title: editingResource.values.title.trim(),
        url: editingResource.values.url.trim(),
        source: editingResource.values.source.trim(),
        order: Number(editingResource.values.order || 0),
      },
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Manage Resources</h2>
        <p className="mt-1 text-sm text-slate-600">
          Pick an Exam, Subject, and Chapter to view or add resources. You can
          edit or delete resources that you added.
        </p>
      </div>

      {/* Dependent dropdowns */}
      <div className="grid gap-4 rounded-card border border-slate-200 bg-surface p-4 md:grid-cols-3">
        <label className="block text-sm font-medium text-slate-800">
          Exam
          <select
            value={examId}
            onChange={handleExamChange}
            className="mt-1.5 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Select exam</option>
            {exams.map((exam) => (
              <option key={exam._id} value={exam._id}>
                {exam.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-800">
          Subject
          <select
            value={subjectId}
            onChange={handleSubjectChange}
            disabled={!examId || subjectsQuery.isPending}
            className="mt-1.5 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100"
          >
            <option value="">Select subject</option>
            {subjects.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-800">
          Chapter
          <select
            value={chapterId}
            onChange={(event) => {
              setChapterId(event.target.value);
              setSuccessMessage("");
            }}
            disabled={!subjectId || chaptersQuery.isPending}
            className="mt-1.5 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100"
          >
            <option value="">Select chapter</option>
            {chapters.map((chapter) => (
              <option key={chapter._id} value={chapter._id}>
                {chapter.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <SuccessMessage message={successMessage} />

      {examsQuery.isError && (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              examsQuery.error.response?.data?.message ||
              "Unable to load exams."
            }
          />
          <button
            type="button"
            onClick={() => examsQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      )}

      {!chapterId ? (
        <EmptyState
          title="Select a chapter"
          message="Choose an exam, subject, and chapter above to add or manage resources."
        />
      ) : (
        <>
          {/* Add resource form */}
          <form
            onSubmit={handleAddSubmit}
            className="space-y-4 rounded-card border border-slate-200 bg-surface p-5"
          >
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Add Resource
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Rules: Lectures must be HTTPS YouTube links (`youtube.com` or
                `youtu.be`). Notes and exercises must use HTTPS links.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-800">
                Type
                <select
                  value={newResource.type}
                  onChange={(event) =>
                    setNewResource((prev) => ({
                      ...prev,
                      type: event.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
                >
                  <option value="lecture">Lecture</option>
                  <option value="note">Note</option>
                  <option value="exercise">Exercise</option>
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-800">
                Title
                <input
                  type="text"
                  value={newResource.title}
                  onChange={(event) =>
                    setNewResource((prev) => ({
                      ...prev,
                      title: event.target.value,
                    }))
                  }
                  required
                  className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>

              <label className="block text-sm font-medium text-slate-800 sm:col-span-2">
                URL (HTTPS)
                <input
                  type="url"
                  value={newResource.url}
                  onChange={(event) =>
                    setNewResource((prev) => ({
                      ...prev,
                      url: event.target.value,
                    }))
                  }
                  placeholder="https://..."
                  required
                  className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>

              <label className="block text-sm font-medium text-slate-800">
                Source (optional)
                <input
                  type="text"
                  value={newResource.source}
                  onChange={(event) =>
                    setNewResource((prev) => ({
                      ...prev,
                      source: event.target.value,
                    }))
                  }
                  placeholder="e.g. NCERT / Khan Academy"
                  className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>

              <label className="block text-sm font-medium text-slate-800">
                Order
                <input
                  type="number"
                  min={0}
                  value={newResource.order}
                  onChange={(event) =>
                    setNewResource((prev) => ({
                      ...prev,
                      order: event.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>
            </div>

            {createMutation.isError && (
              <ErrorMessage
                message={
                  createMutation.error.response?.data?.message ||
                  "Unable to add resource."
                }
              />
            )}

            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-btn bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
            >
              {createMutation.isPending ? "Adding..." : "Add Resource"}
            </button>
          </form>

          {/* Existing resources in chapter */}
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
          ) : resources.length === 0 ? (
            <EmptyState
              title="No resources in this chapter yet"
              message="Use the form above to add the first resource."
            />
          ) : (
            <div className="flex flex-col gap-3">
              {resources.map((resource) => {
                const isOwner =
                  String(resource.addedBy) === String(user?.id);

                return (
                  <div
                    key={resource._id}
                    className="flex flex-col justify-between gap-3 rounded-card border border-slate-200 bg-surface p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        [{resource.type}] {resource.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {resource.source ? `Source: ${resource.source} · ` : ""}
                        Order: {resource.order ?? 0}
                      </p>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block break-all text-xs text-primary hover:underline"
                      >
                        {resource.url}
                      </a>
                    </div>

                    {isOwner ? (
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            updateMutation.reset();
                            setEditingResource({
                              _id: resource._id,
                              values: {
                                type: resource.type,
                                title: resource.title,
                                url: resource.url,
                                source: resource.source || "",
                                order: resource.order ?? 0,
                              },
                            });
                          }}
                          className="rounded-btn border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteMutation.reset();
                            setResourceToDelete(resource);
                          }}
                          className="rounded-btn border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="shrink-0 text-xs text-slate-500">
                        Added by another user
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {editingResource && (
        <ContentFormModal
          title="Edit resource"
          fields={RESOURCE_FIELDS}
          values={editingResource.values}
          submitLabel="Save changes"
          isSaving={updateMutation.isPending}
          errorMessage={
            updateMutation.isError
              ? updateMutation.error.response?.data?.message ||
                "Unable to update resource."
              : ""
          }
          onChange={(event) => {
            const { name, value } = event.target;
            setEditingResource((prev) => ({
              ...prev,
              values: { ...prev.values, [name]: value },
            }));
          }}
          onSubmit={handleEditSubmit}
          onClose={() => {
            updateMutation.reset();
            setEditingResource(null);
          }}
        />
      )}

      {resourceToDelete && (
        <ConfirmDialog
          title="Delete resource"
          message={`Are you sure you want to delete "${resourceToDelete.title}"?`}
          errorMessage={
            deleteMutation.isError
              ? deleteMutation.error.response?.data?.message ||
                "Unable to delete resource."
              : ""
          }
          isDeleting={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(resourceToDelete._id)}
          onCancel={() => {
            deleteMutation.reset();
            setResourceToDelete(null);
          }}
        />
      )}
    </div>
  );
}

export default MentorResourcesTab;
