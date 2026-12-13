import { useEffect, useState } from 'react';
import {
  PRIORITY_OPTIONS,
  SEVERITY_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/bugConstants';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'open',
  severity: 'medium',
  priority: 'medium',
  projectKey: 'GENERAL',
  assigneeName: '',
  reporterName: '',
  tagsText: '',
};

/**
 * Modal dialog form for creating or editing a bug report.
 */
export default function BugForm({
  initialBug = null,
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (initialBug) {
      setForm({
        title: initialBug.title || '',
        description: initialBug.description || '',
        status: initialBug.status || 'open',
        severity: initialBug.severity || 'medium',
        priority: initialBug.priority || 'medium',
        projectKey: initialBug.projectKey || 'GENERAL',
        assigneeName: initialBug.assigneeName || '',
        reporterName: initialBug.reporterName || '',
        tagsText: Array.isArray(initialBug.tags)
          ? initialBug.tags.join(', ')
          : '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setLocalError('');
  }, [initialBug]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = form.title.trim();
    const trimmedDescription = form.description.trim();

    if (trimmedTitle.length < 3) {
      setLocalError('Title must be at least 3 characters.');
      return;
    }

    if (trimmedDescription.length < 5) {
      setLocalError('Description must be at least 5 characters.');
      return;
    }

    setLocalError('');

    const tags = form.tagsText
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    onSubmit({
      title: trimmedTitle,
      description: trimmedDescription,
      status: form.status,
      severity: form.severity,
      priority: form.priority,
      projectKey: form.projectKey.trim().toUpperCase() || 'GENERAL',
      assigneeName: form.assigneeName.trim(),
      reporterName: form.reporterName.trim(),
      tags,
    });
  }

  const displayedError = localError || serverError;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <section
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={initialBug ? 'Edit bug report' : 'Create bug report'}
      >
        <div className="panel-header">
          <h2>{initialBug ? 'Edit Bug Report' : 'Report a New Bug'}</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
          >
            Esc
          </button>
        </div>

        {displayedError && (
          <p className="alert-error" role="alert">
            {displayedError}
          </p>
        )}

        <form className="bug-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="bug-title">Title *</label>
            <input
              id="bug-title"
              name="title"
              type="text"
              className="input"
              placeholder="e.g., Login submit button stays disabled after error"
              value={form.title}
              onChange={handleChange}
              autoFocus
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="bug-description">Description *</label>
            <textarea
              id="bug-description"
              name="description"
              className="textarea"
              rows={5}
              placeholder="Steps to reproduce, expected behavior, and actual behavior..."
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="bug-status">Status</label>
              <select
                id="bug-status"
                name="status"
                className="select"
                value={form.status}
                onChange={handleChange}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="bug-severity">Severity</label>
              <select
                id="bug-severity"
                name="severity"
                className="select"
                value={form.severity}
                onChange={handleChange}
              >
                {SEVERITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="bug-priority">Priority</label>
              <select
                id="bug-priority"
                name="priority"
                className="select"
                value={form.priority}
                onChange={handleChange}
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="bug-project">Project Key</label>
              <input
                id="bug-project"
                name="projectKey"
                type="text"
                className="input mono"
                placeholder="GENERAL"
                value={form.projectKey}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="bug-assignee">Assignee</label>
              <input
                id="bug-assignee"
                name="assigneeName"
                type="text"
                className="input"
                placeholder="e.g., Alex"
                value={form.assigneeName}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="bug-reporter">Reporter</label>
              <input
                id="bug-reporter"
                name="reporterName"
                type="text"
                className="input"
                placeholder="e.g., Suja"
                value={form.reporterName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="bug-tags">Tags (comma-separated)</label>
            <input
              id="bug-tags"
              name="tagsText"
              type="text"
              className="input mono"
              placeholder="ui, auth, regression"
              value={form.tagsText}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : initialBug
                ? 'Save Changes'
                : 'Create Bug'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
