import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubscriptions, getAlerts } from '../api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [subs, setSubs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [subsData, alertsData] = await Promise.all([
        getSubscriptions(user.token),
        getAlerts(user.token),
      ]);
      setSubs(Array.isArray(subsData) ? subsData.slice(0, 5) : []);
      setSummary(alertsData.summary);
      setAlerts((alertsData.alerts || []).filter((a) => a.type !== 'success').slice(0, 3));
      setLoading(false);
    };
    fetchData();
  }, [user.token]);

  if (loading) return <div className="loading-screen">Loading dashboard...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Welcome back, {user.name} 👋</h2>
        <Link to="/subscriptions" className="btn-primary">+ Add Subscription</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Monthly Spend</div>
          <div className="stat-value">PKR {summary?.totalMonthly?.toLocaleString() || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Yearly Projected</div>
          <div className="stat-value">PKR {summary?.totalYearly?.toLocaleString() || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Subscriptions</div>
          <div className="stat-value">{summary?.activeCount || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Alerts</div>
          <div className={`stat-value ${(summary?.alertCount || 0) > 0 ? 'stat-danger' : 'stat-safe'}`}>
            {summary?.alertCount || 0}
          </div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="section">
          <div className="section-header">
            <h3>Active Alerts</h3>
            <Link to="/alerts" className="link-muted">View all →</Link>
          </div>
          {alerts.map((a, i) => (
            <div key={i} className={`alert alert-${a.type}`}>{a.message}</div>
          ))}
        </div>
      )}

      <div className="section">
        <div className="section-header">
          <h3>Recent Subscriptions</h3>
          <Link to="/subscriptions" className="link-muted">View all →</Link>
        </div>
        {subs.length === 0 ? (
          <div className="empty-state">No subscriptions yet. <Link to="/subscriptions">Add one</Link></div>
        ) : (
          <div className="sub-list">
            {subs.map((s) => (
              <div key={s._id} className="sub-item">
                <div className="sub-info">
                  <span className="sub-name">{s.name}</span>
                  <span className="sub-cat">{s.category}</span>
                </div>
                <span className="sub-cost">PKR {s.cost} <small>/{s.billingCycle}</small></span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
