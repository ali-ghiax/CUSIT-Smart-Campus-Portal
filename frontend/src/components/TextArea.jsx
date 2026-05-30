const TextArea = ({ label, error, className = '', ...props }) => (
  <label className={`block ${className}`}>
    <span className="form-label">{label}</span>
    <textarea className="form-field min-h-28 resize-y" {...props} />
    {error ? <span className="form-error">{error}</span> : null}
  </label>
);

export default TextArea;
