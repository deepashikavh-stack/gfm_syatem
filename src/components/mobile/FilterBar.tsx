import { ChevronDown } from 'lucide-react';

interface FilterBarProps {
  filters: {
    severity: string;
    location: string;
    category: string;
  };
  onFilterChange: (filters: any) => void;
}

export function FilterBar({ filters, onFilterChange }: FilterBarProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-gray-700">Filters</h3>
      <div className="flex gap-2 overflow-x-auto pb-2">
        <FilterPill
          label="Severity"
          value={filters.severity}
          options={['All', 'Low', 'Medium', 'High', 'Critical']}
          onChange={value => onFilterChange({ ...filters, severity: value })}
        />
        <FilterPill
          label="Location"
          value={filters.location}
          options={['All', 'Classroom', 'Corridor', 'Washroom', 'Lab', 'Playground', 'Office']}
          onChange={value => onFilterChange({ ...filters, location: value })}
        />
        <FilterPill
          label="Category"
          value={filters.category}
          options={['All', 'Electrical', 'Plumbing', 'Cleaning', 'IT', 'Other']}
          onChange={value => onFilterChange({ ...filters, category: value })}
        />
      </div>
    </div>
  );
}

interface FilterPillProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

function FilterPill({ label, value, options, onChange }: FilterPillProps) {
  return (
    <div className="relative flex-shrink-0">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="appearance-none bg-[#5BA5A8] text-white px-4 py-2 pr-8 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#5BA5A8] focus:ring-offset-2"
      >
        <option value="All">{label}: All</option>
        {options.filter(opt => opt !== 'All').map(option => (
          <option key={option} value={option}>
            {label}: {option}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white pointer-events-none" />
    </div>
  );
}
