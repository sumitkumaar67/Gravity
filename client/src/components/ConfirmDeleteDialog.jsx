import ErrorMessage from "./ErrorMessage";
import Modal from "./Modal";

function ConfirmDeleteDialog({ itemName, onConfirm, onClose, isDeleting, errorMessage }) {
  return (
    <Modal title="Confirm deletion" onClose={onClose}>
      <p>Delete <strong>{itemName}</strong>? This cannot be undone.</p>
      {errorMessage && <ErrorMessage message={errorMessage} />}
      <div className="dialog-actions">
        <button type="button" onClick={onClose} disabled={isDeleting}>Cancel</button>
        <button className="danger-button" type="button" onClick={onConfirm} disabled={isDeleting}>
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDeleteDialog;
