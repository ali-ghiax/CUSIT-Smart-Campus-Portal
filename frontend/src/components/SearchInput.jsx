import { Search } from 'lucide-react';

const SearchInput = ({ value, onChange, placeholder = 'Search records' }) => (
  <label className="relative block w-full min-w-0">
    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
    />
  </label>
);

export default SearchInput;
