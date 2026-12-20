import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createNotice,
  deleteNotice,
  updateNotice,
} from "../../api/adminManageApi";
import { useAdminNotices } from "../../hooks/useAdminNotices";
import ConfirmDialog from "../../components/ConfirmDialog";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import SuccessMessage from "../../components/SuccessMessage";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function AdminNoticesPage() {
  const queryClient = useQueryClient();

  const [formState, setFormState] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [noticeToDelete, setNoticeToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const noticesQuery = useAdminNotices(50);

  const saveMutation = useMutation({
    mutationFn: ({ mode, id, formData }) =>
      mode === "create"
        ? createNotice(formData)
        : updateNotice({ id, formData }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["adminNotices"] });
      queryClient.invalidateQueries({ queryKey: ["publicNotices"] });
      setSuccessMessage(response.message || "Notice saved successfully.");
      closeForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNotice,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["adminNotices"] });
      queryClient.invalidateQueries({ queryKey: ["publicNotices"] });
      setSuccessMessage(response.message || "Notice deleted successfully.");
      setNoticeToDelete(null);
    },
  });

  function openCreate() {
    saveMutation.reset();
    setSuccessMessage("");
    setSelectedFile(null);
    setPreviewUrl("");
    setFileError("");
    setFormState({
      mode: "create",
      id: null,
      title: "",
      message: "",
      existingImageUrl: "",
    });
  }

  function openEdit(notice) {
    saveMutation.reset();
    setSuccessMessage("");
    setSelectedFile(null);
    setPreviewUrl("");
    setFileError("");
    setFormState({
      mode: "edit",
      id: notice._id,
      title: notice.title || "",
      message: notice.message || "",
      existingImageUrl: notice.image?.url || "",
    });
  }

  function closeForm() {
    saveMutation.reset();
    setSelectedFile(null);
    setPreviewUrl("");
    setFileError("");
    setFormState(null);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setFileError("");

    if (!file) {
      setSelectedFile(null);
      setPreviewUrl("");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("Only JPG, PNG, WEBP, and AVIF images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!formState || fileError) return;

    const formData = new FormData();
    formData.append("title", formState.title.trim());
    formData.append("message", formState.message.trim());
    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    saveMutation.mutate({
      mode: formState.mode,
      id: formState.id,
      formData,
    });
  }

  const notices = noticesQuery.data ?? [];
  const activePreview = previewUrl || formState?.existingImageUrl || "";

  return (
    <section className="content-manager">
      <div className="content-header">
        <h1>Notices</h1>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Add notice
        </button>
      </div>

      <SuccessMessage message={successMessage} />

      {noticesQuery.isPending ? (
        <Loader label="Loading notices..." />
      ) : noticesQuery.isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              noticesQuery.error.response?.data?.message ||
              "Unable to load notices."
            }
          />
          <button
            type="button"
            onClick={() => noticesQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : notices.length === 0 ? (
        <EmptyState
          title="No notices yet"
          message="Create your first announcement using the Add notice button."
        />
      ) : (
        <ul className="content-list">
          {notices.map((notice) => (
            <li key={notice._id} className="content-item">
              <div className="content-item-info">
                <strong>{notice.title}</strong>
                <p className="content-subtitle">{notice.message}</p>
                {notice.image?.url && (
                  <img
                    src={notice.image.url}
                    alt={notice.title}
                    className="mt-2 h-24 w-40 rounded-btn border border-slate-200 object-cover"
                  />
                )}
              </div>

              <div className="content-actions">
                <button type="button" onClick={() => openEdit(notice)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger-btn"
                  onClick={() => {
                    deleteMutation.reset();
                    setNoticeToDelete(notice);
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
          title={formState.mode === "create" ? "Add notice" : "Edit notice"}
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
              <span>Message</span>
              <textarea
                rows={4}
                value={formState.message}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    message: event.target.value,
                  }))
                }
                required
              />
            </label>

            <label className="form-field">
              <span>Image (optional, max 5 MB)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileChange}
              />
            </label>

            <ErrorMessage message={fileError} />

            {activePreview && (
              <img
                src={activePreview}
                alt="Notice preview"
                className="max-h-44 w-full rounded-btn border border-slate-200 object-cover"
              />
            )}

            {saveMutation.isError && (
              <ErrorMessage
                message={
                  saveMutation.error.response?.data?.message ||
                  "Unable to save notice."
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
                  ? "Create notice"
                  : "Save changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {noticeToDelete && (
        <ConfirmDialog
          title="Delete notice"
          message={`Are you sure you want to delete "${noticeToDelete.title}"?`}
          errorMessage={
            deleteMutation.isError
              ? deleteMutation.error.response?.data?.message ||
                "Unable to delete notice."
              : ""
          }
          isDeleting={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(noticeToDelete._id)}
          onCancel={() => {
            deleteMutation.reset();
            setNoticeToDelete(null);
          }}
        />
      )}
    </section>
  );
}

export default AdminNoticesPage;
