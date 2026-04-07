import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import { Send, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import SettingsPage from './pages/Settings';

const PrivateRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  return token ? children : <Navigate to="/settings" />;
};

function App() {
  const { token, logout, user } = useContext(AuthContext);

  return (
    <Router>
      <div className="app-container animate-fade-in">
        <nav className="navbar">
          <div className="navbar-brand">
            <Send size={24} color="var(--primary-color)" />
            QueuedMail
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {token ? (
              <>
                <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <LayoutDashboard size={18} /> Dashboard
                </Link>
                <Link to="/settings" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Settings size={18} /> Settings
                </Link>
                <span style={{ color: 'var(--text-main)', fontSize: '0.875rem', paddingLeft: '1rem', borderLeft: '1px solid var(--glass-border)' }}>
                  {user?.email}
                </span>
                <button onClick={logout} style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize:'1rem' }}>
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
               <div style={{ color: 'var(--text-muted)' }}>Setup Required</div>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
