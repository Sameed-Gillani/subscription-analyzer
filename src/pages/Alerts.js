import React, { useEffect, useState } from 'react';
import { getAlerts } from '../api';
import { useAuth } from '../context/AuthContext';

const alertIcon = (type) => {
  if (type === 'danger') return '🚨';
  if (type === 'warning') return '⚠️';
  if (type === 'info') return 'ℹ️';
  if (type === 'success') return '✅';
  return '📢';
};

const Alerts = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAlerts(user.token).then((d) => { setData(d); setLoading(false); });
  }, [user.token]);

  if (loading) return <div className="loading-screen">Running alert checks...</div>;
  if (!data || !data.summary?.activeCount) return (
    <div className="page"><div className="empty-state">No active subscriptions to analyze. Add some first.</div></div>
  );

  const { summary, categoryBreakdown, alerts } = data;

  return (
    <div className="page">
      <div className="page-header"><h2>Alert System 🚨</h2></div>

      {/* Summary */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Monthly Total</div>
          <div className="stat-value">PKR {summary.totalMonthly.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Annual Projected</div>
          <div className="stat-value">PKR {summary.totalYearly.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Subscriptions</div>
          <div className="stat-value">{summary.activeCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Alerts Triggered</div>
          <div className={`stat-value ${summary.alertCount > 0 ? 'stat-danger' : 'stat-safe'}`}>
            {summary.alertCount}
          </div>
        </div>
      </div>

      {/* Alert Results */}
      <div className="section">
        <h3>Alert Check Results</h3>
        <p className="section-desc">
          5 rules evaluated: High Cost (R1), Overspend (R2), Large Yearly (R3), Category Dominance (R4), Subscription Count (R5).
        </p>
        {alerts.map((a, i) => (
          <div key={i} className={`alert alert-${a.type}`}>
            <span className="alert-icon">{alertIcon(a.type)}</span>
            <div className="alert-body">
              {a.rule && <span className="alert-rule">[{a.rule}]</span>}
              <span>{a.message}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Category Breakdown */}
      <div className="section">
        <h3>Spend by Category</h3>
        <div className="category-list">
          {categoryBreakdown.map((cat, i) => (
            <div key={i} className="category-row">
              <div className="cat-header">
                <span>{cat.categoryName}</span>
                <span className="cat-cost">PKR {cat.totalMonthly}/mo</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${cat.percentage}%`, backgroundColor: '#3498db' }} />
              </div>
              <div className="cat-meta">{cat.percentage}% of total · {cat.count} subscription(s)</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Alerts;
