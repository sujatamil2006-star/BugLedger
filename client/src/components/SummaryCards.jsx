/**
 * Compact telemetry strip displaying aggregate bug counts; clicking a metric
 * filters the issue list by that status or critical severity.
 */
export default function SummaryCards({
  summary,
  activeStatus = '',
  activeSeverity = '',
  onSelectFilter,
}) {
  const counts = summary || {
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
    critical: 0,
  };

  const cells = [
    {
      label: 'All Issues',
      value: counts.total,
      dot: 'dot-neutral',
      isActive: !activeStatus && !activeSeverity,
      filter: { status: '', severity: '' },
    },
    {
      label: 'Open',
      value: counts.open,
      dot: 'dot-open',
      isActive: activeStatus === 'open',
      filter: { status: activeStatus === 'open' ? '' : 'open', severity: '' },
    },
    {
      label: 'In Progress',
      value: counts.in_progress,
      dot: 'dot-progress',
      isActive: activeStatus === 'in_progress',
      filter: {
        status: activeStatus === 'in_progress' ? '' : 'in_progress',
        severity: '',
      },
    },
    {
      label: 'Resolved',
      value: counts.resolved,
      dot: 'dot-resolved',
      isActive: activeStatus === 'resolved',
      filter: {
        status: activeStatus === 'resolved' ? '' : 'resolved',
        severity: '',
      },
    },
    {
      label: 'Closed',
      value: counts.closed,
      dot: 'dot-closed',
      isActive: activeStatus === 'closed',
      filter: {
        status: activeStatus === 'closed' ? '' : 'closed',
        severity: '',
      },
    },
    {
      label: 'Critical',
      value: counts.critical,
      dot: 'dot-critical',
      isActive: activeSeverity === 'critical',
      filter: {
        status: '',
        severity: activeSeverity === 'critical' ? '' : 'critical',
      },
    },
  ];

  return (
    <section className="summary-strip" aria-label="Bug summary counts">
      {cells.map((cell) => (
        <button
          key={cell.label}
          type="button"
          className={`summary-cell ${cell.isActive ? 'is-active' : ''}`}
          onClick={() => onSelectFilter && onSelectFilter(cell.filter)}
        >
          <span className="summary-label">
            <span className={`status-dot ${cell.dot}`} aria-hidden="true" />
            {cell.label}
          </span>
          <strong className="summary-value">{cell.value}</strong>
        </button>
      ))}
    </section>
  );
}
