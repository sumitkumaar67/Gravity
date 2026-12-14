import Modal from "./Modal";
import ErrorMessage from "./ErrorMessage";

function ConfirmDialog({
  title,
  message,
  errorMessage,
  isDeleting = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="confirm-message">{message}</p>

      <ErrorMessage message={errorMessage} />

      <div className="modal-actions">
        <button type="button" onClick={onCancel} disabled={isDeleting}>
          Cancel
        </button>

        <button
          type="button"
          className="danger-btn"
          onClick={onConfirm}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
