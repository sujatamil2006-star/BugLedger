import { Link } from 'react-router-dom';
import {
  formatDate,
  formatLabel,
  STATUS_OPTIONS,
} from '../utils/bugConstants';

const STATUS_DOT_MAP = {
  open: 'dot-open',
  in_progress: 'dot-progress',
  resolved: 'dot-resolved',
  closed: 'dot-closed',
};

function getInitials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function getShortId(id) {
  if (!id) return '0000';
  return String(id).slice(-4).toUpperCase();
}

/**
 * Dense engineering ledger table displaying bug reports with inline status updates.
 */
export default function BugList({
  bugs,
  onStatusChange,
  onEdit,
  onDelete,
  updatingId = '',
}) {
  if (!bugs || bugs.length === 0) {
    return (
      <section className="empty-state">
        <h2>No matching bug reports</h2>
        <p>Report a new bug or adjust your active filters.</p>
      </section>
    );
  }

  return (
    <section className="issue-ledger" aria-label="Bug reports list">
      <div className="issue-ledger-header">
        <span>
          {bugs.length} {bugs.length === 1 ? 'issue' : 'issues'}
        </span>
        <span>Status · Severity · Actions</span>
      </div>

      {bugs.map((bug) => (
        <article key={bug._id} className="issue-row">
          <div className="issue-main">
            <div className="issue-headline">
              <span
                className={`status-dot ${STATUS_DOT_MAP[bug.status] || 'dot-neutral'}`}
                title={formatLabel(bug.status)}
                aria-hidden="true"
              />
              <span className="issue-key">
                {bug.projectKey || 'GENERAL'}-{getShortId(bug._id)}
              </span>
              <h3 className="issue-title">
                <Link to={`/bugs/${bug._id}`}>{bug.title}</Link>
              </h3>
              {Array.isArray(bug.tags) && bug.tags.length > 0 && (
                <div className="tag-list">
                  {bug.tags.map((tag) => (
                    <span key={tag} className="tag-chip">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="issue-excerpt">{bug.description}</p>

            <div className="issue-submeta">
              <span className="assignee-chip">
                <span className="avatar-dot" aria-hidden="true">
                  {getInitials(bug.assigneeName)}
                </span>
                {bug.assigneeName || 'Unassigned'}
              </span>
              {bug.reporterName && <span>Reported by {bug.reporterName}</span>}
              <span className="mono">{formatDate(bug.createdAt)}</span>
            </div>
          </div>

          <div className="issue-right">
            <span className={`severity-pill severity-${bug.severity}`}>
              {bug.severity}
            </span>
            <span className="priority-text">
              P:{formatLabel(bug.priority)}
            </span>

            <select
              className="select select-compact"
              value={bug.status}
              disabled={updatingId === bug._id}
              onChange={(e) => onStatusChange(bug._id, e.target.value)}
              aria-label={`Change status for ${bug.title}`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(bug)}
            >
              Edit
            </button>

            <button
              type="button"
              className="btn btn-ghost-danger btn-sm"
              onClick={() => onDelete(bug)}
              aria-label={`Delete ${bug.title}`}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
