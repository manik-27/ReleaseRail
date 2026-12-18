import React, { useEffect, useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('rr_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const initialChecklist = {
  automatedTestsPassed: false,
  codeReviewed: false,
  databaseMigrationReviewed: false,
  rollbackPlanReady: false,
  monitoringVerified: false,
  dependenciesChecked: false
};

const checklistLabels = {
  automatedTestsPassed: 'Automated tests passed',
  codeReviewed: 'Code review completed',
  databaseMigrationReviewed: 'Database migration reviewed',
  rollbackPlanReady: 'Rollback plan ready',
  monitoringVerified: 'Monitoring verified',
  dependenciesChecked: 'Dependencies checked'
};

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('Dashboard');
  const [stats, setStats] = useState({});
  const [releases, setReleases] = useState([]);
  const [services, setServices] = useState([]);
  const [activity, setActivity] = useState([]);
  const [selected, setSelected] = useState(null);
  const [modal, setModal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ name: '', email: 'manik.test@example.com', password: '' });
  const [serviceForm, setServiceForm] = useState({
    name: '', description: '', repository: '',
    environment: 'Development', criticality: 'Medium'
  });
  const [releaseForm, setReleaseForm] = useState({
    title: '', version: '', description: '',
    service: '', environment: 'Staging',
    rollbackPlan: ''
  });

  const loadData = async () => {
    try {
      const [dashboard, releaseData, serviceData] = await Promise.all([
        api.get('/dashboard'), api.get('/releases'), api.get('/services')
      ]);
      setStats(dashboard.data.stats || {});
      setReleases(releaseData.data.releases || []);
      setServices(serviceData.data.services || []);
      setActivity(dashboard.data.recentActivity || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load application data.');
    }
  };

  useEffect(() => {
    if (localStorage.getItem('rr_token')) {
      api.get('/auth/me').then(r => {
        setUser(r.data.user);
      }).catch(() => {
        localStorage.removeItem('rr_token');
      });
    }
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const login = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const response = await api.post(endpoint, auth);
      localStorage.setItem('rr_token', response.data.token);
      setUser(response.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('rr_token');
    setUser(null);
    setPage('Dashboard');
  };

  const createService = async e => {
    e.preventDefault();
    try {
      await api.post('/services', serviceForm);
      setModal('');
      setServiceForm({ name: '', description: '', repository: '', environment: 'Development', criticality: 'Medium' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create service.');
    }
  };

  const createRelease = async e => {
    e.preventDefault();
    try {
      await api.post('/releases', releaseForm);
      setModal('');
      setReleaseForm({ title: '', version: '', description: '', service: '', environment: 'Staging', rollbackPlan: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create release.');
    }
  };

  const openRelease = async id => {
    try {
      const response = await api.get(`/releases/${id}`);
      setSelected(response.data.release);
      setPage('Release details');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load release.');
    }
  };

  const updateChecklist = async (key, value) => {
    try {
      await api.patch(`/releases/${selected._id}/checklist`, { [key]: value });
      await openRelease(selected._id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Checklist update failed.');
    }
  };

  const transition = async action => {
    const reason = action === 'reject' ? window.prompt('Enter rejection reason:') : undefined;
    if (action === 'reject' && !reason) return;
    try {
      await api.post(`/releases/${selected._id}/transition`, { action, reason });
      await openRelease(selected._id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  if (!user) return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand-mark">R</div>
        <p className="eyebrow">RELEASE MANAGEMENT PLATFORM</p>
        <h1>ReleaseRail</h1>
        <p className="muted">Ship with confidence. Every release, under control.</p>
        <form onSubmit={login}>
          {authMode === 'register' && <input placeholder="Full name" required value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} />}
          <input type="email" placeholder="Email address" required value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} />
          <input type="password" placeholder="Password" required value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} />
          {error && <div className="error">{error}</div>}
          <button className="primary full" disabled={loading}>{loading ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <button className="text-button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}>
          {authMode === 'login' ? 'New to ReleaseRail? Create an account' : 'Already registered? Sign in'}
        </button>
      </div>
    </div>
  );

  const navItems = ['Dashboard', 'Releases', 'Services', 'Activity'];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark small">R</span><span>ReleaseRail</span></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navItems.map(item => (
            <button key={item} className={`nav-item ${page === item ? 'active' : ''}`} onClick={() => { setPage(item); setSelected(null); }}>
              <span className="nav-icon">{({ Dashboard: '▦', Releases: '⇧', Services: '◇', Activity: '◷' })[item]}</span>{item}
              {item === 'Releases' && <span className="nav-count">{releases.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-card"><div className="avatar">{user.name?.[0] || 'U'}</div><div><strong>{user.name}</strong><small>{user.role}</small></div></div>
          <button className="logout" onClick={logout}>↗ Sign out</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div><span className="breadcrumb">Workspace / </span><strong>{page}</strong></div>
          <div className="top-actions"><span className="system-status"><i /> All systems operational</span><div className="avatar">{user.name?.[0] || 'U'}</div></div>
        </header>

        <div className="content">
          {error && <div className="error-banner">{error}<button onClick={() => setError('')}>×</button></div>}

          {page === 'Dashboard' && <>
            <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>Good to see you, {user.name?.split(' ')[0]}.</h1><p className="muted">Here's what's happening across your releases.</p></div><button className="primary" onClick={() => setModal('release')}>＋ New release</button></div>
            <div className="stat-grid">
              {[
                ['Total services', stats.totalServices ?? 0, 'Registered services', '◇'],
                ['Total releases', stats.totalReleases ?? 0, 'Across all environments', '⇧'],
                ['Pending reviews', stats.pendingReviews ?? 0, 'Awaiting reviewer action', '◷'],
                ['High-risk releases', stats.highRiskReleases ?? 0, 'Score 50 or above', '⚠']
              ].map(([label, value, sub, icon]) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong>{value}</strong><small>{sub}</small></div>)}
            </div>
            <div className="dashboard-grid">
              <section className="panel release-panel"><div className="panel-heading"><div><h2>Recent releases</h2><p className="muted">Latest deployment activity</p></div><button className="link-button" onClick={() => setPage('Releases')}>View all →</button></div><ReleaseTable releases={releases.slice(0, 5)} onOpen={openRelease} /></section>
              <section className="panel"><div className="panel-heading"><div><h2>Release pipeline</h2><p className="muted">Current lifecycle distribution</p></div></div><div className="pipeline">{[['Draft', stats.draftReleases], ['In review', stats.pendingReviews], ['Approved', stats.approvedReleases], ['Deployed', stats.deployedReleases]].map(([label, value]) => <div className="pipeline-row" key={label}><span>{label}</span><strong>{value || 0}</strong></div>)}</div><div className="risk-note"><span>⚠</span><div><strong>Risk monitoring enabled</strong><p>Every release is assessed before submission.</p></div></div></section>
            </div>
            <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p className="muted">A traceable history of workspace changes</p></div><button className="link-button" onClick={() => setPage('Activity')}>View activity →</button></div><ActivityList items={activity.slice(0, 5)} /></section>
          </>}

          {page === 'Releases' && <><div className="page-heading"><div><p className="eyebrow">CHANGE MANAGEMENT</p><h1>Releases</h1><p className="muted">Track readiness, risk and deployment status.</p></div><button className="primary" onClick={() => setModal('release')}>＋ New release</button></div><section className="panel"><ReleaseTable releases={releases} onOpen={openRelease} /></section></>}

          {page === 'Services' && <><div className="page-heading"><div><p className="eyebrow">SERVICE CATALOG</p><h1>Services</h1><p className="muted">Manage the applications and systems you release.</p></div><button className="primary" onClick={() => setModal('service')}>＋ Add service</button></div><div className="service-grid">{services.map(s => <div className="panel service-card" key={s._id}><div className="service-symbol">◇</div><div className="service-title"><h2>{s.name}</h2><Badge value={s.status || 'Active'} /></div><p className="muted">{s.description || 'No description provided.'}</p><div className="service-meta"><span>{s.environment}</span><Badge value={s.criticality} /></div><small className="muted">Owner: {s.owner}</small></div>)}{!services.length && <Empty title="No services yet" text="Add your first service to start managing releases." />}</div></>}

          {page === 'Activity' && <><div className="page-heading"><div><p className="eyebrow">AUDIT TRAIL</p><h1>Activity</h1><p className="muted">A chronological record of workspace events.</p></div></div><section className="panel"><ActivityList items={activity} /></section></>}

          {page === 'Release details' && selected && <><button className="back-button" onClick={() => setPage('Releases')}>← Back to releases</button><div className="page-heading"><div><p className="eyebrow">RELEASE DETAILS</p><h1>{selected.title}</h1><p className="muted">Version {selected.version} · {selected.service?.name} · {selected.environment}</p></div><Badge value={selected.status} /></div><div className="detail-grid"><section className="panel"><div className="panel-heading"><div><h2>Readiness checklist</h2><p className="muted">Verify every requirement before submission.</p></div></div>{Object.entries(checklistLabels).map(([key, label]) => <label className="check-row" key={key}><input type="checkbox" checked={!!selected.checklist?.[key]} disabled={selected.status !== 'Draft'} onChange={e => updateChecklist(key, e.target.checked)} /><span>{label}</span><span className={selected.checklist?.[key] ? 'check-done' : 'check-pending'}>{selected.checklist?.[key] ? 'Complete' : 'Pending'}</span></label>)}<div className="rollback-box"><strong>Rollback plan</strong><p>{selected.rollbackPlan || 'No rollback plan provided.'}</p></div><div className="action-row">{selected.status === 'Draft' && <button className="primary" onClick={() => transition('submit')}>Submit for review</button>}{['Reviewer', 'Admin'].includes(user.role) && selected.status === 'Submitted' && <button className="primary" onClick={() => transition('review')}>Start review</button>}{['Reviewer', 'Admin'].includes(user.role) && selected.status === 'InReview' && <><button className="primary" onClick={() => transition('approve')}>Approve</button><button className="danger-button" onClick={() => transition('reject')}>Reject</button></>}{['Reviewer', 'Admin'].includes(user.role) && selected.status === 'Approved' && <button className="primary" onClick={() => transition('deploy')}>Mark as deployed</button>}{['Reviewer', 'Admin'].includes(user.role) && selected.status === 'Deployed' && <button className="danger-button" onClick={() => transition('rollback')}>Rollback</button>}</div></section><section className="panel risk-panel"><p className="eyebrow">RISK ASSESSMENT</p><div className="risk-score">{selected.riskScore}<small>/100</small></div><Badge value={selected.riskLevel} /><p className="muted">Calculated from environment, service criticality and readiness checks.</p><h3>Risk factors</h3>{(selected.riskFactors || []).map((factor, i) => <div className="risk-factor" key={i}><span>⚠</span>{factor}</div>)}</section></div></>}
        </div>
      </main>

      {modal && <div className="modal-backdrop" onClick={() => setModal('')}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><h2>{modal === 'service' ? 'Add a service' : 'Create a release'}</h2><button onClick={() => setModal('')}>×</button></div>
        {modal === 'service' ? <form onSubmit={createService}><input placeholder="Service name" required value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} /><textarea placeholder="Description" value={serviceForm.description} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })} /><input placeholder="Repository URL" value={serviceForm.repository} onChange={e => setServiceForm({ ...serviceForm, repository: e.target.value })} /><Select label="Environment" value={serviceForm.environment} onChange={v => setServiceForm({ ...serviceForm, environment: v })} options={['Development', 'Staging', 'Production']} /><Select label="Criticality" value={serviceForm.criticality} onChange={v => setServiceForm({ ...serviceForm, criticality: v })} options={['Low', 'Medium', 'High', 'Critical']} /><button className="primary full">Create service</button></form> :
        <form onSubmit={createRelease}><input placeholder="Release title" required value={releaseForm.title} onChange={e => setReleaseForm({ ...releaseForm, title: e.target.value })} /><input placeholder="Version (e.g. 1.0.0)" required value={releaseForm.version} onChange={e => setReleaseForm({ ...releaseForm, version: e.target.value })} /><textarea placeholder="Release description" value={releaseForm.description} onChange={e => setReleaseForm({ ...releaseForm, description: e.target.value })} /><Select label="Service" value={releaseForm.service} onChange={v => setReleaseForm({ ...releaseForm, service: v })} options={services.map(s => ({ value: s._id, label: s.name }))} /><Select label="Environment" value={releaseForm.environment} onChange={v => setReleaseForm({ ...releaseForm, environment: v })} options={['Development', 'Staging', 'Production']} /><textarea placeholder="Rollback plan (required before submission)" required value={releaseForm.rollbackPlan} onChange={e => setReleaseForm({ ...releaseForm, rollbackPlan: e.target.value })} /><button className="primary full">Create draft release</button></form>}
      </div></div>}
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return <label className="field-label">{label}<select value={value} required onChange={e => onChange(e.target.value)}>{options.map(option => typeof option === 'string' ? <option key={option}>{option}</option> : <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}

function Badge({ value }) {
  return <span className={`badge ${String(value).toLowerCase().replace(/\s/g, '-')}`}>{value}</span>;
}

function ReleaseTable({ releases, onOpen }) {
  if (!releases.length) return <Empty title="No releases found" text="Create a release to see it listed here." />;
  return <div className="table-wrap"><table><thead><tr><th>RELEASE</th><th>SERVICE</th><th>ENVIRONMENT</th><th>RISK</th><th>STATUS</th><th></th></tr></thead><tbody>{releases.map(r => <tr key={r._id} onClick={() => onOpen(r._id)}><td><strong>{r.title}</strong><small>v{r.version}</small></td><td>{r.service?.name || '—'}</td><td>{r.environment}</td><td><span className={`risk-text ${String(r.riskLevel).toLowerCase()}`}>{r.riskScore} · {r.riskLevel}</span></td><td><Badge value={r.status} /></td><td>→</td></tr>)}</tbody></table></div>;
}

function ActivityList({ items }) {
  if (!items.length) return <Empty title="No activity yet" text="Workspace events will appear here." />;
  return <div className="activity-list">{items.map(item => <div className="activity-row" key={item._id}><div className="activity-dot" /><div><strong>{item.action.replaceAll('_', ' ')}</strong><p>{item.details?.name || item.details?.title || item.entityType}</p></div><small>{item.actor?.name || 'User'} · {new Date(item.timestamp).toLocaleString()}</small></div>)}</div>;
}

function Empty({ title, text }) {
  return <div className="empty-state"><div>◇</div><strong>{title}</strong><p>{text}</p></div>;
}

export default App;
