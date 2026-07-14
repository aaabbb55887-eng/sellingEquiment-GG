import { useState, useEffect, createContext, useContext } from 'react';

const TOKEN_KEY = 'netforge_admin_token';

interface AdminAuthCtx {
  token: string | null;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthCtx>({ token: null, logout: () => {} });

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export function AdminPinGate({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_KEY));
  const [checking, setChecking] = useState(true);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Verify stored token is still valid on mount
  useEffect(() => {
    const stored = sessionStorage.getItem(TOKEN_KEY);
    if (!stored) { setChecking(false); return; }
    fetch('/api/admin/verify', { headers: { Authorization: `Bearer ${stored}` } })
      .then(r => r.json())
      .then(d => {
        if (d.valid) setToken(stored);
        else { sessionStorage.removeItem(TOKEN_KEY); setToken(null); }
      })
      .catch(() => { sessionStorage.removeItem(TOKEN_KEY); setToken(null); })
      .finally(() => setChecking(false));
  }, []);

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setPin('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      const r = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error ?? 'Incorrect PIN'); setPin(''); }
      else {
        sessionStorage.setItem(TOKEN_KEY, d.token);
        setToken(d.token);
      }
    } catch {
      setError('Connection error');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#080808' }}>
        <div style={{ color: '#333', fontSize: 13 }}>Verifying…</div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="pin-gate-root">
        <div className="pin-gate-card">
          <div className="pin-gate-logo">NETFORGE</div>
          <div className="pin-gate-tag">ADMIN ACCESS</div>
          <form onSubmit={submit} className="pin-gate-form">
            <label className="pin-gate-label">Enter PIN</label>
            <input
              type="password"
              inputMode="numeric"
              className="pin-gate-input"
              value={pin}
              onChange={e => setPin(e.target.value)}
              autoFocus
              placeholder="••••"
              maxLength={20}
            />
            {error && <div className="pin-gate-error">{error}</div>}
            <button type="submit" className="pin-gate-btn" disabled={submitting || !pin}>
              {submitting ? 'Checking…' : 'Enter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <AdminAuthContext.Provider value={{ token, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
