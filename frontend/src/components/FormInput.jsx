const FormInput = ({ label, error, className = '', ...props }) => (
  <label className={`block ${className}`}>
    <span className="form-label">{label}</span>
    <input className="form-field" {...props} />
    {error ? <span className="form-error">{error}</span> : null}
  </label>
);

export default FormInput;
