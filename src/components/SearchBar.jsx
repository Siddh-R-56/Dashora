import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange }) {
  return (
    <label className="search-field">
      <Search size={18} aria-hidden="true" />
      <input
        aria-label="Search groceries"
        placeholder="Search fruits, milk, snacks..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button className="search-clear" type="button" aria-label="Clear search" onClick={() => onChange('')}>
          <X size={16} />
        </button>
      )}
    </label>
  );
}
