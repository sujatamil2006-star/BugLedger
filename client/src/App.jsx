import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import BugsPage from './pages/BugsPage';
import BugDetailPage from './pages/BugDetailPage';

/**
 * Root application router.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BugsPage />} />
        <Route path="/bugs/:id" element={<BugDetailPage />} />
        <Route
          path="*"
          element={
            <main className="page-container">
              <section className="card">
                <h1>404 — Page Not Found</h1>
                <p className="subtitle">The page you requested does not exist.</p>
                <Link to="/" className="btn btn-primary">
                  Back to BugLedger
                </Link>
              </section>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
