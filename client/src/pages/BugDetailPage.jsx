import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteBug, fetchBugById, updateBug } from '../api/bugs';
import BugForm from '../components/BugForm';
import {
  formatDate,
  formatLabel,
  STATUS_OPTIONS,
} from '../utils/bugConstants';

/**
 * Two-column engineering detail view for inspecting, updating, or deleting a bug report.
 */
export default function BugDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bug, setBug] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchBugById(id)
      .then((res) => {
        if (active) {
          setBug(res.data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load bug report.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleStatusChange(nextStatus) {
    try {
      const res = await updateBug(id, { status: nextStatus });
      setBug(res.data);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to update status.');
    }
  }

  async function handleUpdate(payload) {
    setSubmitting(true);
    setFormError('');
    try {
      const res = await updateBug(id, payload);
      setBug(res.data);
      setEditing(false);
    } catch (err) {
      setFormError(err.message || 'Unable to save changes.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!bug) return;
    const confirmed = window.confirm(
      `Delete bug report "${bug.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await deleteBug(bug._id);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Unable to delete bug report.');
    }
  }

  const shortId = bug?._id ? String(bug._id).slice(-4).toUpperCase() : '0000';

  return (
    <>
      <div className="topbar-wrap">
        <header className="topbar">
          <Link to="/" className="back-link">
            &larr; Back to BugLedger
          </Link>
          {bug && (
            <div className="issue-right">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditing(true)}
              >
                Edit Issue
              </button>
              <button
                type="button"
                className="btn btn-ghost-danger btn-sm"
                onClick={handleDelete}
              >
                Delete
              </button>
            </div>
          )}
        </header>
      </div>

      <div className="app-shell">
        <main className="main-content">
          {loading && <section className="loading-panel">Loading issue...</section>}
          {!loading && error && (
            <p className="alert-error" role="alert">
              {error}
            </p>
          )}

          {!loading && bug && (
            <div className="detail-layout">
              <article className="panel">
                <div className="detail-header">
                  <div>
                    <span className="issue-key">
                      {bug.projectKey || 'GENERAL'}-{shortId}
                    </span>
                    <h1 className="detail-title">{bug.title}</h1>
                  </div>
                </div>
                <p className="detail-description">{bug.description}</p>
              </article>

              <aside className="panel sidebar-meta" aria-label="Issue properties">
                <div className="meta-row">
                  <label htmlFor="detail-status" className="meta-label">
                    Status
                  </label>
                  <select
                    id="detail-status"
                    className="select"
                    value={bug.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="meta-row">
                  <span className="meta-label">Severity</span>
                  <div className="meta-value">
                    <span className={`severity-pill severity-${bug.severity}`}>
                      {bug.severity}
                    </span>
                  </div>
                </div>

                <div className="meta-row">
                  <span className="meta-label">Priority</span>
                  <span className="meta-value">{formatLabel(bug.priority)}</span>
                </div>

                <div className="meta-row">
                  <span className="meta-label">Assignee</span>
                  <span className="meta-value">
                    {bug.assigneeName || 'Unassigned'}
                  </span>
                </div>

                <div className="meta-row">
                  <span className="meta-label">Reporter</span>
                  <span className="meta-value">
                    {bug.reporterName || 'Not specified'}
                  </span>
                </div>

                <div className="meta-row">
                  <span className="meta-label">Created</span>
                  <span className="meta-value mono">
                    {formatDate(bug.createdAt)}
                  </span>
                </div>

                {Array.isArray(bug.tags) && bug.tags.length > 0 && (
                  <div className="meta-row">
                    <span className="meta-label">Tags</span>
                    <div className="tag-list">
                      {bug.tags.map((tag) => (
                        <span key={tag} className="tag-chip">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}
        </main>
      </div>

      {editing && bug && (
        <BugForm
          initialBug={bug}
          submitting={submitting}
          serverError={formError}
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
        />
      )}
    </>
  );
}
