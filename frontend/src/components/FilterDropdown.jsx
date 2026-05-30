const FilterDropdown = ({ value, onChange, options = [], placeholder = 'Filter' }) => (
  <select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="h-11 min-w-40 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
  >
    <option value="">{placeholder}</option>
    {options.map((option) => (
      <option key={option} value={option}>
        {option}
      </option>
    ))}
  </select>
);

export default FilterDropdown;
