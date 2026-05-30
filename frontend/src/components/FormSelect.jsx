const FormSelect = ({ label, error, options = [], className = '', ...props }) => (
  <label className={`block ${className}`}>
    <span className="form-label">{label}</span>
    <select className="form-field" {...props}>
      <option value="">Select {label}</option>
      {options.map((option) => (
        <option key={option.value || option} value={option.value || option}>
          {option.label || option}
        </option>
      ))}
    </select>
    {error ? <span className="form-error">{error}</span> : null}
  </label>
);

export default FormSelect;
