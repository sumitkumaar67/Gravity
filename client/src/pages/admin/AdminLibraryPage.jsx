import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createLibraryItem,
  deleteLibraryItem,
  updateLibraryItem,
} from "../../api/adminManageApi";
import { useAdminLibraryItems } from "../../hooks/useAdminLibraryItems";
import ConfirmDialog from "../../components/ConfirmDialog";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import SuccessMessage from "../../components/SuccessMessage";

function AdminLibraryPage() {
  const queryClient = useQueryClient();

  const [formState, setFormState] = useState(null);
  const [tagInput, setTagInput] = useState("");
  const [tagError, setTagError] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const itemsQuery = useAdminLibraryItems(50);

  const saveMutation = useMutation({
    mutationFn: ({ mode, id, payload }) =>
      mode === "create"
        ? createLibraryItem(payload)
        : updateLibraryItem({ id, payload }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["adminLibraryItems"] });
      queryClient.invalidateQueries({ queryKey: ["library"] });
      setSuccessMessage(
        response.message || "Library item saved successfully."
      );
      closeForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLibraryItem,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["adminLibraryItems"] });
      queryClient.invalidateQueries({ queryKey: ["library"] });
      setSuccessMessage(
        response.message || "Library item deleted successfully."
      );
      setItemToDelete(null);
    },
  });

  function openCreate() {
    saveMutation.reset();
    setSuccessMessage("");
    setTagInput("");
    setTagError("");
    setFormState({
      mode: "create",
      id: null,
      title: "",
      url: "",
      description: "",
      tags: [],
      order: 0,
    });
  }

  function openEdit(item) {
    saveMutation.reset();
    setSuccessMessage("");
    setTagInput("");
    setTagError("");
    setFormState({
      mode: "edit",
      id: item._id,
      title: item.title || "",
      url: item.url || "",
      description: item.description || "",
      tags: Array.isArray(item.tags) ? item.tags : [],
      order: item.order ?? 0,
    });
  }

  function closeForm() {
    saveMutation.reset();
    setTagInput("");
    setTagError("");
    setFormState(null);
  }

  function addTagChip(rawTag) {
    const clean = rawTag.trim().toLowerCase();
    if (!clean) return;

    setTagError("");
    setFormState((prev) => {
      if (!prev || prev.tags.includes(clean)) return prev;
      return { ...prev, tags: [...prev.tags, clean] };
    });
    setTagInput("");
  }

  function handleTagKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTagChip(tagInput);
    }
  }

  function removeTagChip(tagToRemove) {
    setFormState((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!formState) return;

    const pendingTag = tagInput.trim().toLowerCase();
    const finalTags =
      pendingTag && !formState.tags.includes(pendingTag)
        ? [...formState.tags, pendingTag]
        : formState.tags;

    if (finalTags.length === 0) {
      setTagError("Add at least one tag.");
      return;
    }

    setTagError("");
    setTagInput("");

    saveMutation.mutate({
      mode: formState.mode,
      id: formState.id,
      payload: {
        title: formState.title.trim(),
        url: formState.url.trim(),
        description: formState.description.trim(),
        tags: finalTags,
        order: Number(formState.order || 0),
      },
    });
  }

  const items = itemsQuery.data ?? [];

  return (
    <section className="content-manager">
      <div className="content-header">
        <h1>Library</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Add library item
        </button>
      </div>

      <SuccessMessage message={successMessage} />

      {itemsQuery.isPending ? (
        <Loader label="Loading library items..." />
      ) : itemsQuery.isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              itemsQuery.error.response?.data?.message ||
              "Unable to load library items."
            }
          />
          <button
            type="button"
            onClick={() => itemsQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No library items yet"
          message="Add Google Drive or Google Docs links for students."
        />
      ) : (
        <ul className="content-list">
          {items.map((item) => (
            <li key={item._id} className="content-item">
              <div className="content-item-info">
                <strong>{item.title}</strong>
                {item.description && (
                  <p className="content-subtitle">{item.description}</p>
                )}
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="content-link"
                >
                  {item.url}
                </a>
                {Array.isArray(item.tags) && item.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="content-actions">
                <button type="button" onClick={() => openEdit(item)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger-btn"
                  onClick={() => {
                    deleteMutation.reset();
                    setItemToDelete(item);
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {formState && (
        <Modal
          title={
            formState.mode === "create"
              ? "Add library item"
              : "Edit library item"
          }
          onClose={closeForm}
        >
          <form className="content-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Title</span>
              <input
                type="text"
                value={formState.title}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    title: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label className="form-field">
              <span>Google Drive / Docs Link (HTTPS)</span>
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={formState.url}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    url: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label className="form-field">
              <span>Description (optional)</span>
              <textarea
                rows={3}
                value={formState.description}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
              />
            </label>

            <div className="form-field">
              <span>Tags (type and press Enter)</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="e.g. jee-pyqs"
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => addTagChip(tagInput)}
                  className="rounded-btn border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700"
                >
                  Add
                </button>
              </div>

              {formState.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {formState.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTagChip(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="text-slate-500 hover:text-red-600"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <ErrorMessage message={tagError} />
            </div>

            <label className="form-field">
              <span>Order</span>
              <input
                type="number"
                min={0}
                value={formState.order}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    order: event.target.value,
                  }))
                }
              />
            </label>

            {saveMutation.isError && (
              <ErrorMessage
                message={
                  saveMutation.error.response?.data?.message ||
                  "Unable to save library item."
                }
              />
            )}

            <div className="modal-actions">
              <button
                type="button"
                onClick={closeForm}
                disabled={saveMutation.isPending}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
              >
                {saveMutation.isPending
                  ? "Saving..."
                  : formState.mode === "create"
                  ? "Add item"
                  : "Save changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {itemToDelete && (
        <ConfirmDialog
          title="Delete library item"
          message={`Are you sure you want to delete "${itemToDelete.title}"?`}
          errorMessage={
            deleteMutation.isError
              ? deleteMutation.error.response?.data?.message ||
                "Unable to delete library item."
              : ""
          }
          isDeleting={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(itemToDelete._id)}
          onCancel={() => {
            deleteMutation.reset();
            setItemToDelete(null);
          }}
        />
      )}
    </section>
  );
}

export default AdminLibraryPage;
