import { SEVERITY_OPTIONS, STATUS_OPTIONS } from '../utils/bugConstants';

/**
 * Search, status, severity, and sort toolbar for filtering bug reports.
 */
export default function BugFilters({ filters, onChange, onReset }) {
  function handleFieldChange(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value, page: 1 });
  }

  const hasActiveFilters = Boolean(
    filters.search || filters.status || filters.severity || filters.sort !== 'newest'
  );

  return (
    <section className="toolbar-panel" aria-label="Filter bug reports">
      <div className="filters-bar">
        <div className="search-wrap">
          <svg
            className="search-icon"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            name="search"
            className="input"
            placeholder="Filter by title, description, assignee, or project..."
            value={filters.search}
            onChange={handleFieldChange}
            aria-label="Search bugs"
          />
        </div>

        <select
          name="status"
          className="select"
          value={filters.status}
          onChange={handleFieldChange}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          name="severity"
          className="select"
          value={filters.severity}
          onChange={handleFieldChange}
          aria-label="Filter by severity"
        >
          <option value="">All Severities</option>
          {SEVERITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          name="sort"
          className="select"
          value={filters.sort}
          onChange={handleFieldChange}
          aria-label="Sort bugs"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onReset}
          >
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
