import { useCallback, useEffect, useState } from 'react';
import {
  createBug,
  deleteBug,
  fetchBugs,
  updateBug,
} from '../api/bugs';
import { fetchHealthStatus } from '../api/health';
import BugFilters from '../components/BugFilters';
import BugForm from '../components/BugForm';
import BugList from '../components/BugList';
import SummaryCards from '../components/SummaryCards';

const DEFAULT_FILTERS = {
  search: '',
  status: '',
  severity: '',
  sort: 'newest',
  page: 1,
  limit: 20,
};

/**
 * Main BugLedger workspace displaying telemetry strip, filter toolbar,
 * issue ledger list, and create/edit modal dialog.
 */
export default function BugsPage() {
  const [bugs, setBugs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingBug, setEditingBug] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [dbStatus, setDbStatus] = useState('');

  const loadBugs = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const response = await fetchBugs(activeFilters);
      setBugs(response.data || []);
      setSummary(response.summary || null);
      setPagination(response.pagination || null);
      setPageError('');
    } catch (err) {
      setPageError(err.message || 'Failed to load bug reports.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBugs(filters);
  }, [filters, loadBugs]);

  useEffect(() => {
    let active = true;
    fetchHealthStatus()
      .then((res) => {
        if (active) {
          setDbStatus(res?.data?.database || 'unknown');
        }
      })
      .catch(() => {
        if (active) {
          setDbStatus('unreachable');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function openCreateForm() {
    setEditingBug(null);
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(bug) {
    setEditingBug(bug);
    setFormError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingBug(null);
    setFormError('');
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setFormError('');

    try {
      if (editingBug) {
        await updateBug(editingBug._id, payload);
      } else {
        await createBug(payload);
      }
      closeForm();
      await loadBugs(filters);
    } catch (err) {
      const detailsText = Array.isArray(err.details)
        ? err.details.map((d) => d.message).join(' ')
        : '';
      setFormError(detailsText || err.message || 'Unable to save bug report.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(bugId, nextStatus) {
    setUpdatingId(bugId);
    try {
      await updateBug(bugId, { status: nextStatus });
      await loadBugs(filters);
    } catch (err) {
      setPageError(err.message || 'Unable to update status.');
    } finally {
      setUpdatingId('');
    }
  }

  async function handleDelete(bug) {
    const confirmed = window.confirm(
      `Delete bug report "${bug.title}"? This action cannot be undone.`
    );
    if (!confirmed) {
      return;
    }

    try {
      await deleteBug(bug._id);
      await loadBugs(filters);
    } catch (err) {
      setPageError(err.message || 'Unable to delete bug report.');
    }
  }

  const connDotClass =
    dbStatus === 'connected'
      ? 'is-connected'
      : dbStatus === 'unreachable'
      ? 'is-error'
      : '';

  return (
    <>
      <div className="topbar-wrap">
        <header className="topbar">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m8 2 1.88 1.88" />
                <path d="M14.12 3.88 16 2" />
                <path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
                <path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" />
                <path d="M12 20v-9" />
                <path d="M6.53 9C4.6 8.8 3 7.1 3 5" />
                <path d="M6 13H2" />
                <path d="M3 21c0-2.1 1.7-3.9 3.8-4" />
                <path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" />
                <path d="M22 13h-4" />
                <path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />
              </svg>
            </span>
            <div>
              <h1 className="brand-title">BugLedger</h1>
              <div className="brand-meta">
                <span className={`conn-dot ${connDotClass}`} aria-hidden="true" />
                <span>Issue &amp; Defect Ledger</span>
                {dbStatus && <span className="mono">· db:{dbStatus}</span>}
              </div>
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={openCreateForm}>
            + Report Bug
          </button>
        </header>
      </div>

      <div className="app-shell">
        <main className="main-content">
          <SummaryCards
            summary={summary}
            activeStatus={filters.status}
            activeSeverity={filters.severity}
            onSelectFilter={(next) =>
              setFilters((prev) => ({
                ...prev,
                status: next.status,
                severity: next.severity,
                page: 1,
              }))
            }
          />

          <BugFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />

          {pageError && (
            <p className="alert-error" role="alert">
              {pageError}
            </p>
          )}

          {loading ? (
            <section className="loading-panel">Loading bug reports...</section>
          ) : (
            <BugList
              bugs={bugs}
              onStatusChange={handleStatusChange}
              onEdit={openEditForm}
              onDelete={handleDelete}
              updatingId={updatingId}
            />
          )}

          {pagination && pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                }
              >
                Previous
              </button>
              <span className="mono">
                Page {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                }
              >
                Next
              </button>
            </nav>
          )}
        </main>
      </div>

      {showForm && (
        <BugForm
          initialBug={editingBug}
          submitting={submitting}
          serverError={formError}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
        />
      )}
    </>
  );
}
