import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Activity, Mail, RefreshCw, AlertTriangle, MousePointerClick } from 'lucide-react';

const Dashboard = () => {
  const { api } = useContext(AuthContext);
  const [metrics, setMetrics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [summaryRes, logsRes] = await Promise.all([
        api.get('/analytics/summary'),
        api.get('/analytics/logs?limit=20')
      ]);
      setMetrics(summaryRes.data);
      setLogs(logsRes.data.logs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ margin: 0 }}>Overview</h1>
        <button onClick={fetchData} className="btn-primary" style={{ padding: '0.5rem 1rem' }}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="glass-panel metric-card">
          <h3><Mail size={16} /> Total Sent</h3>
          <p className="value">{metrics?.totalSent || 0}</p>
        </div>
        <div className="glass-panel metric-card">
          <h3><Activity size={16} /> Open Rate</h3>
          <p className="value">{metrics?.openRate || '0%'}</p>
        </div>
        <div className="glass-panel metric-card">
          <h3><MousePointerClick size={16} /> Click Rate</h3>
          <p className="value">{metrics?.clickRate || '0%'}</p>
        </div>
        <div className="glass-panel metric-card">
          <h3><AlertTriangle size={16} color="var(--error)" /> Failure Rate</h3>
          <p className="value" style={{ color: 'var(--error)', background: 'none', WebkitTextFillColor: 'initial' }}>{metrics?.failureRate || '0%'}</p>
        </div>
      </div>

      {/* Logs Table */}
      <div className="glass-panel">
        <h3 style={{ margin: '0 0 1.5rem 0' }}>Recent Dispatch Logs</h3>
        <div className="data-table-container">
          <table>
            <thead>
              <tr>
                <th>Recipient</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Sent At</th>
                <th>Opened At</th>
                <th>Retries</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id}>
                  <td style={{ fontWeight: 500 }}>{log.recipientEmail}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{log.subject}</td>
                  <td>
                    <span className={`status-badge status-${log.status}`}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    {log.sentAt ? new Date(log.sentAt).toLocaleString() : '-'}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    {log.openedAt ? new Date(log.openedAt).toLocaleString() : '-'}
                  </td>
                  <td>{log.retryCount > 0 ? log.retryCount : '-'}</td>
                </tr>
              ))}
              {logs.length === 0 && !loading && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No emails have been processed yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Dashboard;
