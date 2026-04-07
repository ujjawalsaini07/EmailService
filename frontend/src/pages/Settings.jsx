import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Shield, KeyRound, Mail, CheckCircle, Copy } from 'lucide-react';

const SettingsPage = () => {
  const { login, api } = useContext(AuthContext);
  const [formData, setFormData] = useState({ email: '', smtpEmail: '', appPassword: '' });
  const [apiKey, setApiKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/settings/credentials', formData);
      setApiKey(res.data.apiKey);
      login(res.data.token, res.data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem 1rem' }} className="animate-fade-in">
      <div className="glass-panel">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0 }}>
          <Shield color="var(--primary-color)" /> Configuration
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          Connect your SMTP provider to automatically provision API keys for the queued email sender.
        </p>
        
        {apiKey ? (
          <div style={{ padding: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--accent)', borderRadius: '8px' }}>
             <h3 style={{ margin: '0 0 1rem 0', color: 'var(--accent)', display: 'flex', alignItems:'center', gap:'0.5rem' }}>
               <CheckCircle size={20} /> Setup Complete!
             </h3>
             <p style={{ margin: '0 0 0.5rem 0' }}>Here is your unique API Key. Please save it now, as it will <strong>never be shown again</strong>.</p>
             <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
               <input readOnly value={apiKey} className="input-field" style={{ margin: 0, fontFamily: 'monospace' }} />
               <button onClick={handleCopy} className="btn-primary" style={{ padding: '0 1rem' }}>
                 {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
               </button>
             </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}
            
            <label>Master Account Email</label>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', position: 'relative' }}>
              <Mail style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }} size={18} />
              <input type="email" required className="input-field" style={{ paddingLeft: '3rem', marginBottom: 0 }} placeholder="you@company.com" 
                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>

            <label>SMTP Email Address (Sender)</label>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', position: 'relative' }}>
              <Mail style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }} size={18} />
              <input type="email" required className="input-field" style={{ paddingLeft: '3rem', marginBottom: 0 }} placeholder="no-reply@company.com"
                value={formData.smtpEmail} onChange={e => setFormData({...formData, smtpEmail: e.target.value})} />
            </div>

            <label>SMTP App Password</label>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', position: 'relative' }}>
              <KeyRound style={{ position: 'absolute', left: '1rem', color: 'var(--text-muted)' }} size={18} />
              <input type="password" required className="input-field" style={{ paddingLeft: '3rem', marginBottom: 0 }} placeholder="••••••••••••••••"
                value={formData.appPassword} onChange={e => setFormData({...formData, appPassword: e.target.value})} />
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? 'Provisioning...' : 'Save & Generate API Key'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
