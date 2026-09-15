import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, ChevronRight, CircleUserRound, LayoutDashboard, LogOut, Mail, Phone, RefreshCw, Users } from 'lucide-react';
import './AdminPanel.css';

interface Lead {
  id: string;
  username: string;
  platform: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface Session { authenticated: boolean; username: string | null; }

const request = async <T,>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  const body = await response.json().catch(() => null) as { error?: string } | T | null;
  if (!response.ok) throw new Error((body as { error?: string } | null)?.error ?? 'Something went wrong. Please try again.');
  return body as T;
};

const formatDate = (date: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

export function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const loadLeads = async () => {
    setIsLoadingLeads(true);
    try { setLeads((await request<{ leads: Lead[] }>('/api/admin/leads')).leads); }
    catch { setSession({ authenticated: false, username: null }); }
    finally { setIsLoadingLeads(false); }
  };

  useEffect(() => {
    request<Session>('/api/admin/session').then((nextSession) => {
      setSession(nextSession);
      if (nextSession.authenticated) void loadLeads();
    }).catch(() => setSession({ authenticated: false, username: null }));
  }, []);

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);
    try {
      const nextSession = await request<{ username: string }>('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      window.history.replaceState({}, '', '/admin');
      setPassword('');
      setSession({ authenticated: true, username: nextSession.username });
      await loadLeads();
    } catch (error) { setLoginError(error instanceof Error ? error.message : 'We could not sign you in.'); }
    finally { setIsLoggingIn(false); }
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    window.history.replaceState({}, '', '/admin/login');
    setLeads([]);
    setSession({ authenticated: false, username: null });
  };

  if (session === null) return <main className="sza-shell sza-loading" aria-live="polite">Loading secure workspace…</main>;

  if (!session.authenticated) return (
    <main className="sza-shell sza-login-shell">
      <section className="sza-login-card" aria-labelledby="admin-login-title">
        <p className="sza-wordmark">SANZIQ<span>.</span></p>
        <p className="sza-kicker">Private workspace</p>
        <h1 id="admin-login-title">Welcome back.</h1>
        <p className="sza-login-copy">Sign in to review creator requests and manage your next steps.</p>
        <form onSubmit={(event) => void login(event)} className="sza-login-form">
          <label><span>Username</span><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required /></label>
          <label><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
          {loginError && <p className="sza-error" role="alert">{loginError}</p>}
          <button type="submit" disabled={isLoggingIn}>{isLoggingIn ? 'Signing in…' : 'Enter workspace'} <ArrowUpRight size={17} aria-hidden="true" /></button>
        </form>
      </section>
    </main>
  );

  return (
    <main className="sza-shell sza-dashboard-shell">
      <aside className="sza-sidebar">
        <a className="sza-wordmark" href="/">SANZIQ<span>.</span></a>
        <div className="sza-sidebar-label">Workspace</div>
        <nav aria-label="Admin navigation"><a className="sza-nav-link sza-nav-link--active" href="#creator-requests"><Users size={17} />Creator requests<span>{leads.length}</span></a><span className="sza-nav-link sza-nav-link--soon"><LayoutDashboard size={17} />More tools <small>soon</small></span></nav>
        <div className="sza-admin-profile"><span><CircleUserRound size={17} /></span><div><strong>{session.username}</strong><small>Administrator</small></div><button type="button" onClick={() => void logout()} aria-label="Sign out"><LogOut size={17} /></button></div>
      </aside>
      <section className="sza-content" id="creator-requests">
        <header className="sza-header"><div><p className="sza-kicker">Creator intelligence</p><h1>Creator requests.</h1><p>Every completed profile request, ready for your team.</p></div><button type="button" className="sza-refresh" onClick={() => void loadLeads()} disabled={isLoadingLeads}><RefreshCw size={16} className={isLoadingLeads ? 'sza-spin' : ''} />Refresh</button></header>
        <div className="sza-stat-grid"><article><span>Total requests</span><strong>{leads.length}</strong><small>Since your workspace started</small></article><article><span>Newest request</span><strong>{leads[0] ? `@${leads[0].username}` : '—'}</strong><small>{leads[0] ? formatDate(leads[0].createdAt) : 'Waiting for your first request'}</small></article></div>
        <section className="sza-leads-card" aria-labelledby="requests-heading"><div className="sza-leads-title"><div><p className="sza-kicker">Inbox</p><h2 id="requests-heading">Profile analysis requests</h2></div><span>{leads.length} total</span></div>
          {isLoadingLeads ? <p className="sza-empty">Refreshing requests…</p> : leads.length === 0 ? <div className="sza-empty"><Users size={25} /><h3>No creator requests yet</h3><p>When someone completes the hero form, their details will appear here.</p></div> : <div className="sza-table-wrap"><table><thead><tr><th>Creator</th><th>Platform</th><th>Contact</th><th>Submitted</th></tr></thead><tbody>{leads.map((lead) => <tr key={lead.id}><td><strong>@{lead.username}</strong><a href={lead.platform === 'instagram' ? `https://instagram.com/${lead.username}` : '#'} target={lead.platform === 'instagram' ? '_blank' : undefined} rel="noreferrer">View profile <ChevronRight size={13} /></a></td><td><span className="sza-platform">{lead.platform}</span></td><td><a href={`mailto:${lead.email}`}><Mail size={14} />{lead.email}</a><a href={`tel:${lead.phone}`}><Phone size={14} />{lead.phone}</a></td><td>{formatDate(lead.createdAt)}</td></tr>)}</tbody></table></div>}
        </section>
      </section>
    </main>
  );
}
