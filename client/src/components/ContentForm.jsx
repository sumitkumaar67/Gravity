import { useState } from "react";
import ErrorMessage from "./ErrorMessage";

function ContentForm({ fields, initialValues, onSubmit, isSaving, errorMessage, submitLabel }) {
  const [values, setValues] = useState(initialValues);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const payload = Object.fromEntries(fields.map((field) => [
      field.name,
      field.type === "number" ? Number(values[field.name]) : values[field.name],
    ]));
    onSubmit(payload);
  }

  return (
    <form className="content-form" onSubmit={handleSubmit}>
      {fields.map((field) => (
        <label key={field.name}>
          {field.label}
          {field.type === "textarea" ? (
            <textarea name={field.name} value={values[field.name] ?? ""} onChange={handleChange} required={field.required} />
          ) : field.type === "select" ? (
            <select name={field.name} value={values[field.name] ?? ""} onChange={handleChange} required={field.required}>
              {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          ) : (
            <input type={field.type || "text"} name={field.name} value={values[field.name] ?? ""} onChange={handleChange} required={field.required} min={field.min} placeholder={field.placeholder} />
          )}
        </label>
      ))}
      {errorMessage && <ErrorMessage message={errorMessage} />}
      <button type="submit" disabled={isSaving}>{isSaving ? "Saving..." : submitLabel}</button>
    </form>
  );
}

export default ContentForm;
