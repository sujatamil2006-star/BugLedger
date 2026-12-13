import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../src/App';

const MOCK_BUGS_RESPONSE = {
  success: true,
  data: [
    {
      _id: '65f1a2b3c4d5e6f7a8b9c0d1',
      title: 'Navbar overlaps on mobile view',
      description: 'Menu items wrap over the brand logo below 480px width.',
      status: 'open',
      severity: 'high',
      priority: 'medium',
      projectKey: 'UI',
      assigneeName: 'Alex',
      reporterName: 'Suja',
      tags: ['css', 'mobile'],
      createdAt: '2026-12-13T10:00:00.000Z',
    },
  ],
  summary: {
    total: 1,
    open: 1,
    in_progress: 0,
    resolved: 0,
    closed: 0,
    critical: 0,
  },
  pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
};

describe('BugLedger App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('renders summary counts and fetched bug reports', async () => {
    globalThis.fetch = vi.fn((url) => {
      if (String(url).includes('/health')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { status: 'ok', database: 'connected' },
          }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => MOCK_BUGS_RESPONSE,
      });
    });

    render(<App />);

    expect(screen.getByRole('heading', { name: 'BugLedger' })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Navbar overlaps on mobile view')).toBeInTheDocument();
    });

    expect(screen.getByText('UI-C0D1')).toBeInTheDocument();
    expect(screen.getByText('#css')).toBeInTheDocument();
  });

  it('filters bugs when clicking a metric in the telemetry strip', async () => {
    const fetchMock = vi.fn((url) => {
      if (String(url).includes('/health')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { status: 'ok', database: 'connected' },
          }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => MOCK_BUGS_RESPONSE,
      });
    });

    globalThis.fetch = fetchMock;

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Navbar overlaps on mobile view')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Open/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('status=open'),
        expect.any(Object)
      );
    });
  });

  it('opens the Report Bug form and submits a new bug report', async () => {
    const fetchMock = vi.fn((url, options) => {
      if (String(url).includes('/health')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { status: 'ok', database: 'connected' },
          }),
        });
      }

      if (options?.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { _id: '65f1a2b3c4d5e6f7a8b9c0d2', title: 'Crash on export' },
          }),
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => MOCK_BUGS_RESPONSE,
      });
    });

    globalThis.fetch = fetchMock;

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Navbar overlaps on mobile view')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /\+ Report Bug/i }));

    fireEvent.change(screen.getByLabelText(/Title \*/i), {
      target: { value: 'Crash on CSV export' },
    });
    fireEvent.change(screen.getByLabelText(/Description \*/i), {
      target: { value: 'Clicking export throws TypeError when list is empty.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Bug/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/bugs'),
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  it('displays an error message when loading bugs fails', async () => {
    globalThis.fetch = vi.fn((url) => {
      if (String(url).includes('/health')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            success: true,
            data: { status: 'ok', database: 'connected' },
          }),
        });
      }

      return Promise.reject(new Error('Network error'));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Network error/i);
    });
  });
});
