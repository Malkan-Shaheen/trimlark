import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleUserRound,
  Inbox,
  LogOut,
  Mail,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import './AdminPanel.css';

const REQUEST_STATUSES = [
  'new',
  'contacted',
  'in-progress',
  'on-hold',
  'onboarding',
  'active',
  'converted',
  'completed',
  'lost',
  'rejected',
  'cancelled',
] as const;

type CreatorRequestStatus = typeof REQUEST_STATUSES[number];
type CreatorRequestFilter = 'all' | CreatorRequestStatus;
type AdminTab = 'requests' | 'inquiries' | 'users' | 'add-user';

interface Lead {
  id: string;
  username: string;
  platform: string;
  email: string;
  phone: string;
  status: CreatorRequestStatus;
  createdAt: string;
}

interface SupportInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface AdminUser {
  id: string;
  name: string;
  email: string | null;
  username: string;
  role: 'Owner' | 'Administrator';
  source: 'environment' | 'managed';
  createdAt: string | null;
  isCurrent: boolean;
  canDelete: boolean;
}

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
const formatStatus = (status: CreatorRequestStatus) => status.split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
const formatCount = (value: number) => value > 999 ? '999+' : String(value);
const normalizeSearch = (value: string) => value.trim().toLowerCase();
const TEMPORARY_LEAD_STATUSES_KEY = 'sanziq-admin-temporary-lead-statuses';
const BLOCKED_LEAD_EMAILS_KEY = 'sanziq-blocked-lead-emails';

const readTemporaryLeadStatuses = (): Record<string, CreatorRequestStatus> => {
  if (typeof window === 'undefined') return {};
  try {
    const stored = JSON.parse(window.localStorage.getItem(TEMPORARY_LEAD_STATUSES_KEY) ?? '{}') as Record<string, unknown>;
    return Object.fromEntries(Object.entries(stored).filter((entry): entry is [string, CreatorRequestStatus] => REQUEST_STATUSES.includes(entry[1] as CreatorRequestStatus)));
  } catch { return {}; }
};

const saveTemporaryLeadStatus = (id: string, status: CreatorRequestStatus | null) => {
  if (typeof window === 'undefined') return;
  const statuses = readTemporaryLeadStatuses();
  if (status) statuses[id] = status;
  else delete statuses[id];
  window.localStorage.setItem(TEMPORARY_LEAD_STATUSES_KEY, JSON.stringify(statuses));
};

const saveBlockedLeadEmails = (leads: Lead[]) => {
  if (typeof window === 'undefined') return;
  const blockedEmails = [...new Set(leads
    .filter((lead) => lead.status === 'new' || lead.status === 'active')
    .map((lead) => lead.email.trim().toLowerCase()))];
  window.localStorage.setItem(BLOCKED_LEAD_EMAILS_KEY, JSON.stringify(blockedEmails));
};

const profileUrlFor = (platform: string, username: string) => {
  const handle = encodeURIComponent(username);
  const urls: Record<string, string> = {
    instagram: `https://instagram.com/${handle}`,
    tiktok: `https://www.tiktok.com/@${handle}`,
    youtube: `https://www.youtube.com/@${handle}`,
    snapchat: `https://www.snapchat.com/add/${handle}`,
  };
  return urls[platform] ?? '#';
};

function SearchBar({ value, onChange, placeholder, resultLabel }: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  resultLabel: string;
}) {
  return (
    <div className="sza-search-row">
      <label className="sza-search">
        <Search size={17} aria-hidden="true" />
        <span className="sza-sr-only">Search</span>
        <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      </label>
      <span className="sza-search-results" aria-live="polite">{resultLabel}</span>
    </div>
  );
}

function NavCount({ value, label }: { value: number; label: string }) {
  return <span className="sza-nav-count" title={`${value} ${label}`} aria-label={`${value} ${label}`}>{formatCount(value)}</span>;
}

function StatusDropdown({ lead, disabled, onChange }: {
  lead: Lead;
  disabled: boolean;
  onChange: (status: CreatorRequestStatus) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});

  const positionMenu = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const width = Math.max(rect.width, 168);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openAbove = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(150, Math.min(520, openAbove ? spaceAbove : spaceBelow));

    setMenuStyle({
      left: Math.min(Math.max(8, rect.left), window.innerWidth - width - 8),
      width,
      maxHeight,
      ...(openAbove
        ? { bottom: window.innerHeight - rect.top + 7 }
        : { top: rect.bottom + 7 }),
    });
  };

  const toggleMenu = () => {
    if (disabled) return;
    if (!isOpen) positionMenu();
    setIsOpen((current) => !current);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    const closeOnOutsideScroll = (event: Event) => {
      if (menuRef.current?.contains(event.target as Node)) return;
      setIsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', closeOnOutsideScroll, true);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', closeOnOutsideScroll, true);
    };
  }, [isOpen]);

  return (
    <>
      <div className="sza-status-picker">
        <button
          ref={triggerRef}
          type="button"
          className={`sza-status-trigger sza-status--${lead.status}${isOpen ? ' is-open' : ''}`}
          aria-label={`Change status for @${lead.username}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          disabled={disabled}
          onClick={toggleMenu}
        >
          <span>{formatStatus(lead.status)}</span>
          <ChevronDown className="sza-status-chevron" size={15} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
      {isOpen && createPortal(
        <div ref={menuRef} className="sza-status-menu" role="listbox" aria-label={`Status for @${lead.username}`} style={menuStyle}>
          {REQUEST_STATUSES.map((status) => (
            <button
              type="button"
              role="option"
              aria-selected={status === lead.status}
              className={status === lead.status ? 'is-selected' : ''}
              key={status}
              onClick={() => {
                setIsOpen(false);
                if (status !== lead.status) onChange(status);
              }}
            >
              <span>{formatStatus(status)}</span>
              {status === lead.status && <Check size={14} strokeWidth={2.4} aria-hidden="true" />}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}

export function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [inquiries, setInquiries] = useState<SupportInquiry[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [isLoadingInquiries, setIsLoadingInquiries] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [leadsError, setLeadsError] = useState('');
  const [userError, setUserError] = useState('');
  const [userNotice, setUserNotice] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [requestStatusFilter, setRequestStatusFilter] = useState<CreatorRequestFilter>('all');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', username: '', password: '' });
  const [searchQueries, setSearchQueries] = useState<Record<AdminTab, string>>({ requests: '', inquiries: '', users: '', 'add-user': '' });

  const handleAuthError = (error: unknown) => {
    if (error instanceof AdminRequestError && error.status === 401) {
      setSession({ authenticated: false, username: null });
      return true;
    }
    return false;
  };

  const loadLeads = async () => {
    setIsLoadingLeads(true);
    setLeadsError('');
    try {
      const result = await request<{ leads: Lead[] }>('/api/admin/leads');
      const temporaryStatuses = readTemporaryLeadStatuses();
      const nextLeads = result.leads.map((lead) => ({
        ...lead,
        status: temporaryStatuses[lead.id] ?? (REQUEST_STATUSES.includes(lead.status) ? lead.status : 'new'),
      }));
      saveBlockedLeadEmails(nextLeads);
      setLeads(nextLeads);
    }
    catch (error) {
      if (!handleAuthError(error)) setLeadsError(error instanceof Error ? error.message : 'We could not load creator requests.');
    } finally { setIsLoadingLeads(false); }
  };

  const loadInquiries = async () => {
    setIsLoadingInquiries(true);
    try { setInquiries((await request<{ inquiries: SupportInquiry[] }>('/api/admin/inquiries')).inquiries); }
    catch (error) {
      if (!handleAuthError(error)) setInquiries([]);
    } finally { setIsLoadingInquiries(false); }
  };

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    setUserError('');
    try {
      const result = await request<{ users: AdminUser[]; canManage?: boolean }>('/api/admin/users');
      setAdminUsers(result.users);
      setCanManageUsers(result.canManage !== false);
    } catch (error) {
      if (!handleAuthError(error)) setUserError(error instanceof Error ? error.message : 'We could not load workspace users.');
    } finally { setIsLoadingUsers(false); }
  };

  const loadWorkspace = async () => Promise.all([loadLeads(), loadInquiries(), loadUsers()]);

  const showTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setUserNotice('');
    if (tab === 'requests' && leads.length === 0) void loadLeads();
    if (tab === 'inquiries' && inquiries.length === 0) void loadInquiries();
    if ((tab === 'users' || tab === 'add-user') && adminUsers.length === 0) void loadUsers();
  };

  const updateSearch = (tab: AdminTab, value: string) => setSearchQueries((current) => ({ ...current, [tab]: value }));

  const filteredLeads = useMemo(() => {
    const query = normalizeSearch(searchQueries.requests);
    return leads.filter((lead) => {
      if (requestStatusFilter !== 'all' && lead.status !== requestStatusFilter) return false;
      if (!query) return true;
      return [lead.username, lead.platform, lead.email, lead.phone, formatStatus(lead.status)].join(' ').toLowerCase().includes(query);
    });
  }, [leads, requestStatusFilter, searchQueries.requests]);

  const requestStatusCounts = useMemo(() => REQUEST_STATUSES.reduce<Record<CreatorRequestStatus, number>>((counts, status) => {
    counts[status] = leads.filter((lead) => lead.status === status).length;
    return counts;
  }, {} as Record<CreatorRequestStatus, number>), [leads]);

  const filteredInquiries = useMemo(() => {
    const query = normalizeSearch(searchQueries.inquiries);
    if (!query) return inquiries;
    return inquiries.filter((inquiry) => [inquiry.name, inquiry.email, inquiry.subject, inquiry.message].join(' ').toLowerCase().includes(query));
  }, [inquiries, searchQueries.inquiries]);

  const filteredUsers = useMemo(() => {
    const query = normalizeSearch(searchQueries.users);
    if (!query) return adminUsers;
    return adminUsers.filter((user) => [user.name, user.email ?? '', user.username, user.role].join(' ').toLowerCase().includes(query));
  }, [adminUsers, searchQueries.users]);

  const filteredUsersForAddPage = useMemo(() => {
    const query = normalizeSearch(searchQueries['add-user']);
    if (!query) return adminUsers;
    return adminUsers.filter((user) => [user.name, user.email ?? '', user.username, user.role].join(' ').toLowerCase().includes(query));
  }, [adminUsers, searchQueries]);

  const createAdminUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSavingUser(true);
    setUserError('');
    setUserNotice('');
    try {
      const result = await request<{ users: AdminUser[]; invitedEmail: string }>('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });
      setAdminUsers(result.users);
      setNewUser({ name: '', email: '', username: '', password: '' });
      setUserNotice(`Workspace access created and invitation sent to ${result.invitedEmail}.`);
    } catch (error) { setUserError(error instanceof Error ? error.message : 'We could not add this user.'); }
    finally { setIsSavingUser(false); }
  };

  const generateTemporaryPassword = () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    const values = new Uint32Array(14);
    window.crypto.getRandomValues(values);
    const generated = `Sz!${Array.from(values, (value) => alphabet[value % alphabet.length]).join('')}`;
    setNewUser((current) => ({ ...current, password: generated }));
  };

  const removeAdminUser = async (user: AdminUser) => {
    if (!user.canDelete || !window.confirm(`Remove ${user.name} from this workspace?`)) return;
    setUserError('');
    try { setAdminUsers((await request<{ users: AdminUser[] }>(`/api/admin/users?id=${encodeURIComponent(user.id)}`, { method: 'DELETE' })).users); }
    catch (error) { setUserError(error instanceof Error ? error.message : 'We could not remove this user.'); }
  };

  const changeLeadStatus = async (lead: Lead, status: CreatorRequestStatus) => {
    const previousStatus = lead.status;
    setUpdatingLeadId(lead.id);
    setLeadsError('');
    setLeads((current) => {
      const nextLeads = current.map((item) => item.id === lead.id ? { ...item, status } : item);
      saveBlockedLeadEmails(nextLeads);
      return nextLeads;
    });
    try {
      const result = await request<{ lead: Lead }>('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: lead.id, status }),
      });
      setLeads((current) => {
        const nextLeads = current.map((item) => item.id === lead.id ? result.lead : item);
        saveBlockedLeadEmails(nextLeads);
        return nextLeads;
      });
      saveTemporaryLeadStatus(lead.id, null);
    } catch (error) {
      if (handleAuthError(error)) {
        setLeads((current) => {
          const nextLeads = current.map((item) => item.id === lead.id ? { ...item, status: previousStatus } : item);
          saveBlockedLeadEmails(nextLeads);
          return nextLeads;
        });
      } else {
        saveTemporaryLeadStatus(lead.id, status);
      }
    } finally { setUpdatingLeadId(null); }
  };

  useEffect(() => {
    request<Session>('/api/admin/session').then((nextSession) => {
      setSession(nextSession);
      if (nextSession.authenticated) void loadWorkspace();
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
      await loadWorkspace();
    } catch (error) { setLoginError(error instanceof Error ? error.message : 'We could not sign you in.'); }
    finally { setIsLoggingIn(false); }
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    window.history.replaceState({}, '', '/admin/login');
    setLeads([]);
    setInquiries([]);
    setAdminUsers([]);
    setCanManageUsers(false);
    setActiveTab('requests');
    setSession({ authenticated: false, username: null });
  };

  const activeStatuses = new Set<CreatorRequestStatus>(['onboarding', 'active', 'in-progress', 'contacted']);
  const activeLeadCount = leads.filter((lead) => activeStatuses.has(lead.status)).length;
  const convertedLeadCount = leads.filter((lead) => lead.status === 'converted' || lead.status === 'completed').length;
  const contentId = {
    requests: 'creator-requests',
    inquiries: 'support-inquiries',
    users: 'user-management',
    'add-user': 'add-user',
  }[activeTab];

  if (session === null) return <main className="sza-shell sza-loading" aria-live="polite">Loading secure workspace…</main>;

  if (!session.authenticated) return (
    <main className="sza-shell sza-login-shell">
      <section className="sza-login-card" aria-labelledby="admin-login-title">
        <a className="sza-login-logo" href="/" aria-label="Return to SANZIQ home"><img src="/images/logo.png" width="445" height="160" alt="SANZIQ" /></a>
        <div className="sza-login-heading"><p className="sza-kicker">Private workspace</p><h1 id="admin-login-title">Welcome back.</h1><p className="sza-login-copy">Sign in to review requests, inquiries and workspace access.</p></div>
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

  const usersTable = (users: AdminUser[]) => (
    <div className="sza-table-wrap">
      <table className="sza-users-table">
        <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Added</th><th><span className="sza-sr-only">Actions</span></th></tr></thead>
        <tbody>{users.map((user) => (
          <tr key={user.id}>
            <td><div className="sza-user-cell"><span className="sza-user-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span><div><strong>{user.name}</strong><small>@{user.username}{user.isCurrent ? ' · You' : ''}</small></div></div></td>
            <td>{user.email ? <a href={`mailto:${user.email}`}><Mail size={14} />{user.email}</a> : <span className="sza-muted-value">Environment account</span>}</td>
            <td><span className="sza-user-role"><ShieldCheck size={13} />{user.role}</span></td>
            <td>{user.createdAt ? formatDate(user.createdAt) : 'Protected'}</td>
            <td className="sza-user-action">{user.canDelete ? <button type="button" onClick={() => void removeAdminUser(user)} aria-label={`Remove ${user.name}`}><Trash2 size={15} />Remove</button> : <span>{user.isCurrent ? 'Current account' : 'Protected'}</span>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );

  return (
    <main className={`sza-shell sza-dashboard-shell${isSidebarCollapsed ? ' sza-sidebar-collapsed' : ''}`}>
      <aside className="sza-sidebar">
        <div className="sza-sidebar-head">
          <a className="sza-wordmark" href="/" aria-label="Return to SANZIQ home"><img src="/images/logo.png" width="445" height="160" alt="SANZIQ" /><span className="sza-wordmark-compact" aria-hidden="true">S</span></a>
          <button type="button" className="sza-sidebar-toggle" onClick={() => setIsSidebarCollapsed((value) => !value)} aria-label={isSidebarCollapsed ? 'Open sidebar' : 'Close sidebar'} aria-expanded={!isSidebarCollapsed} title={isSidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}>{isSidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
        </div>
        <div className="sza-sidebar-divider" aria-hidden="true" />
        <div className="sza-sidebar-label">Workspace</div>
        <nav aria-label="Admin navigation">
          <button type="button" className={`sza-nav-link${activeTab === 'requests' ? ' sza-nav-link--active' : ''}`} onClick={() => showTab('requests')} aria-label="Creator requests" title="Creator requests"><Users size={17} /><span className="sza-nav-label">Creator requests</span><NavCount value={leads.length} label="creator requests" /></button>
          <button type="button" className={`sza-nav-link${activeTab === 'inquiries' ? ' sza-nav-link--active' : ''}`} onClick={() => showTab('inquiries')} aria-label="Support inquiries" title="Support inquiries"><MessageSquareText size={17} /><span className="sza-nav-label">Inquiries</span><NavCount value={inquiries.length} label="support inquiries" /></button>
          <button type="button" className={`sza-nav-link${activeTab === 'users' ? ' sza-nav-link--active' : ''}`} onClick={() => showTab('users')} aria-label="User management" title="User management"><ShieldCheck size={17} /><span className="sza-nav-label">Users</span><NavCount value={adminUsers.length} label="workspace users" /></button>
          <button type="button" className={`sza-nav-link${activeTab === 'add-user' ? ' sza-nav-link--active' : ''}`} onClick={() => showTab('add-user')} aria-label="Add user" title="Add user"><UserPlus size={17} /><span className="sza-nav-label">Add user</span></button>
        </nav>
        <div className="sza-admin-profile"><span><CircleUserRound size={17} /></span><div><strong>{session.username}</strong><small>Administrator</small></div><button type="button" onClick={() => void logout()} aria-label="Sign out"><LogOut size={17} /></button></div>
      </aside>

      <section className="sza-content" id={contentId}>
        {activeTab === 'requests' && <>
          <header className="sza-header"><div><p className="sza-kicker">Creator intelligence</p><h1>Creator requests.</h1><p>Review every request, find a creator quickly and keep its progress up to date.</p></div><button type="button" className="sza-refresh" onClick={() => void loadLeads()} disabled={isLoadingLeads}><RefreshCw size={16} className={isLoadingLeads ? 'sza-spin' : ''} />Refresh</button></header>
          {leadsError && <div className="sza-data-error" role="alert"><div><strong>Creator requests need attention.</strong><span>{leadsError}</span></div><button type="button" onClick={() => void loadLeads()} disabled={isLoadingLeads}><RefreshCw size={15} className={isLoadingLeads ? 'sza-spin' : ''} />Retry</button></div>}
          <div className="sza-status-filters" role="group" aria-label="Filter creator requests by status">
            <button type="button" className={`sza-status-filter sza-status-filter--all${requestStatusFilter === 'all' ? ' is-active' : ''}`} aria-pressed={requestStatusFilter === 'all'} onClick={() => setRequestStatusFilter('all')}><span className="sza-status-filter-dot" aria-hidden="true" />All <strong>({leads.length})</strong></button>
            {REQUEST_STATUSES.map((status) => <button type="button" className={`sza-status-filter${requestStatusFilter === status ? ` is-active sza-status--${status}` : ''}`} aria-pressed={requestStatusFilter === status} onClick={() => setRequestStatusFilter(status)} key={status}><span className="sza-status-filter-dot" aria-hidden="true" />{formatStatus(status)} <strong>({requestStatusCounts[status]})</strong></button>)}
          </div>
          <div className="sza-stat-grid sza-stat-grid--three"><article><span>Total requests</span><strong>{leads.length}</strong><small>All creator submissions</small></article><article><span>Currently moving</span><strong>{activeLeadCount}</strong><small>Contacted, active or in progress</small></article><article><span>Converted</span><strong>{convertedLeadCount}</strong><small>Converted or completed</small></article></div>
          <SearchBar value={searchQueries.requests} onChange={(value) => updateSearch('requests', value)} placeholder="Search creator, platform, email, phone or status…" resultLabel={`${filteredLeads.length} of ${leads.length} requests`} />
          <section className="sza-leads-card" aria-labelledby="requests-heading">
            <div className="sza-leads-title"><div><p className="sza-kicker">Pipeline</p><h2 id="requests-heading">Profile analysis requests</h2></div><span>{leads.length} total</span></div>
            {isLoadingLeads ? <p className="sza-empty">Refreshing requests…</p> : filteredLeads.length === 0 ? <div className="sza-empty"><Inbox size={25} /><h3>{leads.length ? 'No matching requests' : 'No creator requests yet'}</h3><p>{leads.length ? 'Try a different search term.' : 'Completed hero forms will appear here.'}</p></div> : <div className="sza-table-wrap"><table className="sza-requests-table"><thead><tr><th>Creator</th><th>Platform</th><th>Contact</th><th>Status</th><th>Submitted</th></tr></thead><tbody>{filteredLeads.map((lead) => <tr key={lead.id}><td><strong>@{lead.username}</strong><a href={profileUrlFor(lead.platform, lead.username)} target="_blank" rel="noreferrer">View profile <ChevronRight size={13} /></a></td><td><span className="sza-platform">{lead.platform}</span></td><td><a href={`mailto:${lead.email}`}><Mail size={14} />{lead.email}</a><a href={`tel:${lead.phone}`}><Phone size={14} />{lead.phone}</a></td><td><StatusDropdown lead={lead} disabled={updatingLeadId === lead.id} onChange={(status) => void changeLeadStatus(lead, status)} /></td><td>{formatDate(lead.createdAt)}</td></tr>)}</tbody></table></div>}
          </section>
        </>}

        {activeTab === 'inquiries' && <>
          <header className="sza-header"><div><p className="sza-kicker">Support inbox</p><h1>Inquiries.</h1><p>Every message sent from the support page, organized for follow-up.</p></div><button type="button" className="sza-refresh" onClick={() => void loadInquiries()} disabled={isLoadingInquiries}><RefreshCw size={16} className={isLoadingInquiries ? 'sza-spin' : ''} />Refresh</button></header>
          <div className="sza-stat-grid"><article><span>Total inquiries</span><strong>{inquiries.length}</strong><small>Messages from the support page</small></article><article><span>Latest inquiry</span><strong>{inquiries[0]?.name ?? '—'}</strong><small>{inquiries[0] ? formatDate(inquiries[0].createdAt) : 'Waiting for a message'}</small></article></div>
          <SearchBar value={searchQueries.inquiries} onChange={(value) => updateSearch('inquiries', value)} placeholder="Search name, email, subject or message…" resultLabel={`${filteredInquiries.length} of ${inquiries.length} inquiries`} />
          <section className="sza-leads-card" aria-labelledby="inquiries-heading"><div className="sza-leads-title"><div><p className="sza-kicker">Inbox</p><h2 id="inquiries-heading">Support messages</h2></div><span>{inquiries.length} total</span></div>
            {isLoadingInquiries ? <p className="sza-empty">Loading inquiries…</p> : filteredInquiries.length === 0 ? <div className="sza-empty"><MessageSquareText size={25} /><h3>{inquiries.length ? 'No matching inquiries' : 'No inquiries yet'}</h3><p>{inquiries.length ? 'Try a different search term.' : 'Support form messages will appear here.'}</p></div> : <div className="sza-table-wrap"><table className="sza-inquiries-table"><thead><tr><th>From</th><th>Subject & message</th><th>Contact</th><th>Received</th></tr></thead><tbody>{filteredInquiries.map((inquiry) => <tr key={inquiry.id}><td><strong>{inquiry.name}</strong></td><td><strong>{inquiry.subject}</strong><p className="sza-message-preview" title={inquiry.message}>{inquiry.message}</p></td><td><a href={`mailto:${inquiry.email}`}><Mail size={14} />{inquiry.email}</a></td><td>{formatDate(inquiry.createdAt)}</td></tr>)}</tbody></table></div>}
          </section>
        </>}

        {activeTab === 'users' && <>
          <header className="sza-header"><div><p className="sza-kicker">Access control</p><h1>Users.</h1><p>Review the people who can sign in to this workspace.</p></div><div className="sza-header-actions"><button type="button" className="sza-refresh" onClick={() => void loadUsers()} disabled={isLoadingUsers}><RefreshCw size={16} className={isLoadingUsers ? 'sza-spin' : ''} />Refresh</button>{canManageUsers && <button type="button" className="sza-add-user" onClick={() => showTab('add-user')}><UserPlus size={17} />Add user</button>}</div></header>
          {userError && <p className="sza-user-error" role="alert">{userError}</p>}
          {!isLoadingUsers && !canManageUsers && !userError && <p className="sza-user-note">User management remains read-only in production until the database is connected.</p>}
          <SearchBar value={searchQueries.users} onChange={(value) => updateSearch('users', value)} placeholder="Search name, email, username or role…" resultLabel={`${filteredUsers.length} of ${adminUsers.length} users`} />
          <section className="sza-leads-card sza-users-card" aria-labelledby="users-heading"><div className="sza-leads-title"><div><p className="sza-kicker">Workspace access</p><h2 id="users-heading">Administrators</h2></div><span>{adminUsers.length} total</span></div>{isLoadingUsers ? <p className="sza-empty">Loading users…</p> : filteredUsers.length ? usersTable(filteredUsers) : <div className="sza-empty"><Users size={25} /><h3>No matching users</h3><p>Try a different search term.</p></div>}</section>
        </>}

        {activeTab === 'add-user' && <>
          <header className="sza-header"><div><p className="sza-kicker">Access control</p><h1>Add user.</h1><p>Create an administrator account and email their temporary sign-in details.</p></div></header>
          {userNotice && <p className="sza-user-success" role="status">{userNotice}</p>}
          {userError && <p className="sza-user-error" role="alert">{userError}</p>}
          {!canManageUsers ? <p className="sza-user-note">Connect the database to enable managed users in production. Local development uses the secure JSON store.</p> : <section className="sza-user-editor sza-user-editor--page" aria-labelledby="add-user-heading"><div className="sza-user-editor-heading"><div><p className="sza-kicker">New administrator</p><h2 id="add-user-heading">Create workspace access</h2><p>The user will receive their username, temporary password and sign-in link by email.</p></div></div><form onSubmit={(event) => void createAdminUser(event)}><label><span>Full name</span><input value={newUser.name} onChange={(event) => setNewUser((current) => ({ ...current, name: event.target.value }))} placeholder="Team member name" autoComplete="name" required /></label><label><span>Email address</span><input type="email" value={newUser.email} onChange={(event) => setNewUser((current) => ({ ...current, email: event.target.value }))} placeholder="name@company.com" autoComplete="email" required /></label><label><span>Username</span><input value={newUser.username} onChange={(event) => setNewUser((current) => ({ ...current, username: event.target.value }))} placeholder="username" autoComplete="off" pattern="[a-zA-Z0-9._-]{3,32}" required /></label><label><span>Temporary password</span><div className="sza-password-field"><input type="text" value={newUser.password} onChange={(event) => setNewUser((current) => ({ ...current, password: event.target.value }))} placeholder="At least 10 characters" minLength={10} maxLength={128} autoComplete="new-password" required /><button type="button" onClick={generateTemporaryPassword}>Generate</button></div></label><button type="submit" disabled={isSavingUser}>{isSavingUser ? 'Creating & sending…' : 'Create user & send email'}<ArrowUpRight size={17} /></button></form></section>}
          <SearchBar value={searchQueries['add-user']} onChange={(value) => updateSearch('add-user', value)} placeholder="Search existing users before adding someone…" resultLabel={`${filteredUsersForAddPage.length} existing users`} />
          <section className="sza-leads-card sza-users-card" aria-labelledby="existing-users-heading"><div className="sza-leads-title"><div><p className="sza-kicker">Duplicate check</p><h2 id="existing-users-heading">Existing access</h2></div><span>{adminUsers.length} total</span></div>{isLoadingUsers ? <p className="sza-empty">Loading users…</p> : filteredUsersForAddPage.length ? usersTable(filteredUsersForAddPage) : <div className="sza-empty"><Users size={25} /><h3>No matching users</h3><p>This person does not appear in the current workspace list.</p></div>}</section>
        </>}
      </section>
    </main>
  );
}
