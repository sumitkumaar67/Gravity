import Modal from "./Modal";
import FormField from "./FormField";
import ErrorMessage from "./ErrorMessage";

function ContentFormModal({
  title,
  fields,
  values,
  submitLabel,
  savingLabel = "Saving...",
  isSaving = false,
  errorMessage = "",
  onChange,
  onSubmit,
  onClose,
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <form className="content-form" onSubmit={onSubmit}>
        {fields.map((field) => (
          <FormField
            key={field.name}
            label={field.label}
            name={field.name}
            type={field.type}
            value={values[field.name] ?? ""}
            onChange={onChange}
            required={field.required}
            min={field.min}
            placeholder={field.placeholder}
            options={field.options}
          />
        ))}

        <ErrorMessage message={errorMessage} />

        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={isSaving}>
            Cancel
          </button>

          <button type="submit" disabled={isSaving}>
            {isSaving ? savingLabel : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ContentFormModal;
