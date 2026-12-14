function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  min,
  placeholder = "",
  options = [],
}) {
  return (
    <label className="form-field">
      <span>{label}</span>

      {type === "textarea" ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
        />
      ) : type === "select" ? (
        <select name={name} value={value} onChange={onChange} required={required}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          min={min}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

export default FormField;
