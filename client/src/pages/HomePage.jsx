import { useEffect, useState } from 'react';
import { fetchHealthStatus } from '../api/health';

/**
 * Stage 2 landing page verifying the React shell and backend API connectivity.
 */
export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadHealth() {
      try {
        const result = await fetchHealthStatus();
        if (isMounted) {
          setHealth(result.data);
          setError('');
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to reach backend API.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadHealth();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="page-container">
      <section className="card">
        <h1>BugLedger</h1>
        <p className="subtitle">
          Stage 2 MERN Foundation — Ready for feature development.
        </p>

        <div className="status-box" aria-live="polite">
          <h2>API Connection Status</h2>
          {loading && <p>Checking backend health...</p>}
          {!loading && error && (
            <p className="status-error">Backend unreachable: {error}</p>
          )}
          {!loading && health && (
            <ul className="status-list">
              <li>
                <strong>Service:</strong> {health.service}
              </li>
              <li>
                <strong>Status:</strong> {health.status}
              </li>
              <li>
                <strong>Database:</strong> {health.database}
              </li>
              <li>
                <strong>Environment:</strong> {health.environment}
              </li>
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
