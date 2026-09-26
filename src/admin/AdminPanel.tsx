import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, ChevronRight, CircleUserRound, LogOut, Mail, PanelLeftClose, PanelLeftOpen, Phone, RefreshCw, ShieldCheck, Trash2, UserPlus, Users, X } from 'lucide-react';
import './AdminPanel.css';

interface Lead {
  id: string;
  username: string;
  platform: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface AdminUser {
  id: string;
  name: string;
  username: string;
  role: 'Owner' | 'Administrator';
  source: 'environment' | 'managed';
  createdAt: string | null;
  isCurrent: boolean;
  canDelete: boolean;
}

type AdminTab = 'requests' | 'users';

interface Session { authenticated: boolean; username: string | null; }

class AdminRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'AdminRequestError';
    this.status = status;
  }
}

const request = async <T,>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  const contentType = response.headers.get('content-type') ?? '';
  const body = contentType.includes('application/json')
    ? await response.json().catch(() => null) as { error?: string } | T | null
    : null;
  if (!response.ok) throw new AdminRequestError((body as { error?: string } | null)?.error ?? 'Something went wrong. Please try again.', response.status);
  if (body === null) throw new Error('The admin API is unavailable. Restart the SANZIQ server and try again.');
  return body as T;
};

const formatDate = (date: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

export function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [leadsError, setLeadsError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [userError, setUserError] = useState('');
  const [newUser, setNewUser] = useState({ name: '', username: '', password: '' });

  const loadLeads = async () => {
    setIsLoadingLeads(true);
    setLeadsError('');
    try { setLeads((await request<{ leads: Lead[] }>('/api/admin/leads')).leads); }
    catch (error) {
      if (error instanceof AdminRequestError && error.status === 401) {
        setSession({ authenticated: false, username: null });
        return;
      }
      setLeadsError(error instanceof Error ? error.message : 'We could not load creator requests.');
    }
    finally { setIsLoadingLeads(false); }
  };

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    setUserError('');
    try {
      const result = await request<{ users: AdminUser[]; canManage?: boolean }>('/api/admin/users');
      setAdminUsers(result.users);
      setCanManageUsers(result.canManage !== false);
    }
    catch (error) { setUserError(error instanceof Error ? error.message : 'We could not load workspace users.'); }
    finally { setIsLoadingUsers(false); }
  };

  const showUsers = () => {
    setActiveTab('users');
    if (adminUsers.length === 0) void loadUsers();
  };

  const createAdminUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSavingUser(true);
    setUserError('');
    try {
      const result = await request<{ users: AdminUser[] }>('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });
      setAdminUsers(result.users);
      setNewUser({ name: '', username: '', password: '' });
      setIsUserFormOpen(false);
    } catch (error) { setUserError(error instanceof Error ? error.message : 'We could not add this user.'); }
    finally { setIsSavingUser(false); }
  };

  const removeAdminUser = async (user: AdminUser) => {
    if (!user.canDelete || !window.confirm(`Remove ${user.name} from this workspace?`)) return;
    setUserError('');
    try { setAdminUsers((await request<{ users: AdminUser[] }>(`/api/admin/users?id=${encodeURIComponent(user.id)}`, { method: 'DELETE' })).users); }
    catch (error) { setUserError(error instanceof Error ? error.message : 'We could not remove this user.'); }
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
    setAdminUsers([]);
    setCanManageUsers(false);
    setActiveTab('requests');
    setSession({ authenticated: false, username: null });
  };

  if (session === null) return <main className="sza-shell sza-loading" aria-live="polite">Loading secure workspace…</main>;

  if (!session.authenticated) return (
    <main className="sza-shell sza-login-shell">
      <section className="sza-login-card" aria-labelledby="admin-login-title">
        <a className="sza-login-logo" href="/" aria-label="Return to SANZIQ home">
          <img src="/images/logo.png" width="445" height="160" alt="SANZIQ" />
        </a>
        <div className="sza-login-heading">
          <p className="sza-kicker">Private workspace</p>
          <h1 id="admin-login-title">Welcome back.</h1>
          <p className="sza-login-copy">Sign in to review creator requests and manage your next steps.</p>
        </div>
        <form onSubmit={(event) => void login(event)} className="sza-login-form">
          <label><span>Username</span><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" placeholder="Enter your username" aria-invalid={Boolean(loginError)} aria-describedby={loginError ? 'admin-login-error' : undefined} autoFocus required /></label>
          <label><span>Password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter your password" aria-invalid={Boolean(loginError)} aria-describedby={loginError ? 'admin-login-error' : undefined} required /></label>
          {loginError && <p className="sza-error" id="admin-login-error" role="alert">{loginError}</p>}
          <button type="submit" disabled={isLoggingIn}>{isLoggingIn ? 'Signing in…' : 'Enter workspace'} <ArrowUpRight size={17} aria-hidden="true" /></button>
        </form>
        <p className="sza-login-security"><span aria-hidden="true" />Secure administrator access</p>
      </section>
    </main>
  );

  return (
    <main className={`sza-shell sza-dashboard-shell${isSidebarCollapsed ? ' sza-sidebar-collapsed' : ''}`}>
      <aside className="sza-sidebar">
        <div className="sza-sidebar-head">
          <a className="sza-wordmark" href="/" aria-label="Return to SANZIQ home">
            <img src="/images/logo.png" width="445" height="160" alt="SANZIQ" />
            <span className="sza-wordmark-compact" aria-hidden="true">S</span>
          </a>
          <button
            type="button"
            className="sza-sidebar-toggle"
            onClick={() => setIsSidebarCollapsed((isCollapsed) => !isCollapsed)}
            aria-label={isSidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
            aria-expanded={!isSidebarCollapsed}
            title={isSidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
          >
            {isSidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        <div className="sza-sidebar-divider" aria-hidden="true" />
        <div className="sza-sidebar-label">Workspace</div>
        <nav aria-label="Admin navigation">
          <button type="button" className={`sza-nav-link${activeTab === 'requests' ? ' sza-nav-link--active' : ''}`} onClick={() => setActiveTab('requests')} aria-label="Creator requests" title="Creator requests">
            <Users size={17} /><span className="sza-nav-label">Creator requests</span><span className="sza-nav-count">{leads.length}</span>
          </button>
          <button type="button" className={`sza-nav-link${activeTab === 'users' ? ' sza-nav-link--active' : ''}`} onClick={showUsers} aria-label="User management" title="User management">
            <ShieldCheck size={17} /><span className="sza-nav-label">User management</span><span className="sza-nav-count">{adminUsers.length || '—'}</span>
          </button>
        </nav>
        <div className="sza-admin-profile"><span><CircleUserRound size={17} /></span><div><strong>{session.username}</strong><small>Administrator</small></div><button type="button" onClick={() => void logout()} aria-label="Sign out"><LogOut size={17} /></button></div>
      </aside>
      <section className="sza-content" id={activeTab === 'requests' ? 'creator-requests' : 'user-management'}>
        {activeTab === 'requests' ? <>
        <header className="sza-header"><div><p className="sza-kicker">Creator intelligence</p><h1>Creator requests.</h1><p>Every completed profile request, ready for your team.</p></div><button type="button" className="sza-refresh" onClick={() => void loadLeads()} disabled={isLoadingLeads}><RefreshCw size={16} className={isLoadingLeads ? 'sza-spin' : ''} />Refresh</button></header>
        {leadsError && <div className="sza-data-error" role="alert"><div><strong>Creator requests are temporarily unavailable.</strong><span>{leadsError}</span></div><button type="button" onClick={() => void loadLeads()} disabled={isLoadingLeads}><RefreshCw size={15} className={isLoadingLeads ? 'sza-spin' : ''} />Retry</button></div>}
        <div className="sza-stat-grid"><article><span>Total requests</span><strong>{leads.length}</strong><small>Since your workspace started</small></article><article><span>Newest request</span><strong>{leads[0] ? `@${leads[0].username}` : '—'}</strong><small>{leads[0] ? formatDate(leads[0].createdAt) : 'Waiting for your first request'}</small></article></div>
        <section className="sza-leads-card" aria-labelledby="requests-heading"><div className="sza-leads-title"><div><p className="sza-kicker">Inbox</p><h2 id="requests-heading">Profile analysis requests</h2></div><span>{leads.length} total</span></div>
          {isLoadingLeads ? <p className="sza-empty">Refreshing requests…</p> : leads.length === 0 ? <div className="sza-empty"><Users size={25} /><h3>No creator requests yet</h3><p>When someone completes the hero form, their details will appear here.</p></div> : <div className="sza-table-wrap"><table><thead><tr><th>Creator</th><th>Platform</th><th>Contact</th><th>Submitted</th></tr></thead><tbody>{leads.map((lead) => <tr key={lead.id}><td><strong>@{lead.username}</strong><a href={lead.platform === 'instagram' ? `https://instagram.com/${lead.username}` : '#'} target={lead.platform === 'instagram' ? '_blank' : undefined} rel="noreferrer">View profile <ChevronRight size={13} /></a></td><td><span className="sza-platform">{lead.platform}</span></td><td><a href={`mailto:${lead.email}`}><Mail size={14} />{lead.email}</a><a href={`tel:${lead.phone}`}><Phone size={14} />{lead.phone}</a></td><td>{formatDate(lead.createdAt)}</td></tr>)}</tbody></table></div>}
        </section>
        </> : <>
          <header className="sza-header">
            <div><p className="sza-kicker">Access control</p><h1>User management.</h1><p>Add or remove administrators who can access this workspace.</p></div>
            <div className="sza-header-actions">
              <button type="button" className="sza-refresh" onClick={() => void loadUsers()} disabled={isLoadingUsers}><RefreshCw size={16} className={isLoadingUsers ? 'sza-spin' : ''} />Refresh</button>
              {canManageUsers && <button type="button" className="sza-add-user" onClick={() => { setUserError(''); setIsUserFormOpen(true); }}><UserPlus size={17} />Add user</button>}
            </div>
          </header>

          {isUserFormOpen && <section className="sza-user-editor" aria-labelledby="add-user-heading">
            <div className="sza-user-editor-heading"><div><p className="sza-kicker">New administrator</p><h2 id="add-user-heading">Add workspace access</h2></div><button type="button" onClick={() => setIsUserFormOpen(false)} aria-label="Close add-user form"><X size={18} /></button></div>
            <form onSubmit={(event) => void createAdminUser(event)}>
              <label><span>Full name</span><input value={newUser.name} onChange={(event) => setNewUser((current) => ({ ...current, name: event.target.value }))} placeholder="Team member name" autoComplete="name" required /></label>
              <label><span>Username</span><input value={newUser.username} onChange={(event) => setNewUser((current) => ({ ...current, username: event.target.value }))} placeholder="username" autoComplete="off" pattern="[a-zA-Z0-9._-]{3,32}" required /></label>
              <label><span>Temporary password</span><input type="password" value={newUser.password} onChange={(event) => setNewUser((current) => ({ ...current, password: event.target.value }))} placeholder="At least 10 characters" minLength={10} maxLength={128} autoComplete="new-password" required /></label>
              <button type="submit" disabled={isSavingUser}>{isSavingUser ? 'Adding user…' : 'Add administrator'}<ArrowUpRight size={17} /></button>
            </form>
          </section>}

          {userError && <p className="sza-user-error" role="alert">{userError}</p>}
          {!isLoadingUsers && !canManageUsers && !userError && <p className="sza-user-note">User management is read-only for now. The protected environment owner remains available for sign-in.</p>}
          <section className="sza-leads-card sza-users-card" aria-labelledby="users-heading">
            <div className="sza-leads-title"><div><p className="sza-kicker">Workspace access</p><h2 id="users-heading">Administrators</h2></div><span>{adminUsers.length} total</span></div>
            {isLoadingUsers ? <p className="sza-empty">Loading users…</p> : <div className="sza-table-wrap"><table><thead><tr><th>User</th><th>Role</th><th>Added</th><th><span className="sza-sr-only">Actions</span></th></tr></thead><tbody>{adminUsers.map((user) => <tr key={user.id}><td><div className="sza-user-cell"><span className="sza-user-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span><div><strong>{user.name}</strong><small>@{user.username}{user.isCurrent ? ' · You' : ''}</small></div></div></td><td><span className="sza-user-role"><ShieldCheck size={13} />{user.role}</span></td><td>{user.createdAt ? formatDate(user.createdAt) : 'Environment account'}</td><td className="sza-user-action">{user.canDelete ? <button type="button" onClick={() => void removeAdminUser(user)} aria-label={`Remove ${user.name}`}><Trash2 size={15} />Remove</button> : <span>{user.isCurrent ? 'Current account' : 'Protected'}</span>}</td></tr>)}</tbody></table></div>}
          </section>
        </>}
      </section>
    </main>
  );
}
