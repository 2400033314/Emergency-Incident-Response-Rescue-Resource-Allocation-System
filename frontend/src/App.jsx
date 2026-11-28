import { useEffect, useState } from 'react';
import { Activity, AlertCircle, ArrowUpRight, Boxes, CheckCircle2, ChevronRight, CircleHelp, Clock3, Command, ExternalLink, Gauge, Grid2X2, KeyRound, LayoutDashboard, MapPinned, Menu, Network, Plus, Radio, RefreshCw, Route, ShieldCheck, Siren, UserRound, X } from 'lucide-react';
import './auth.css';

const seedIncidents = [
  { id: 'INC-2048', title: 'Northbridge flood response', priority: 'CRITICAL', status: 'In response', units: '12 units', elapsed: '08:42', description: 'Riverline district / Sector 04' },
  { id: 'INC-2047', title: 'East district power outage', priority: 'HIGH', status: 'Allocating', units: '7 units', elapsed: '14:18', description: 'East district / Grid 8' },
  { id: 'INC-2046', title: 'Harbor road collision', priority: 'HIGH', status: 'In response', units: '5 units', elapsed: '22:06', description: 'Harbor road / Junction 12' },
  { id: 'INC-2045', title: 'Westside medical assist', priority: 'MEDIUM', status: 'Monitoring', units: '3 units', elapsed: '31:50', description: 'Westside / Block 16' }
];
const services = [
  ['incident-service', 'Incident intake and command', '8081', '12ms', 'HEALTHY'], ['allocation-service', 'Rescue resource allocation', '8083', '18ms', 'HEALTHY'], ['dispatch-service', 'Unit dispatch coordination', '8084', '21ms', 'HEALTHY'], ['auth-service', 'JWT identity and access', '8082', '9ms', 'HEALTHY'], ['discovery-service', 'Eureka service registry', '8761', '4ms', 'HEALTHY'], ['notification-service', 'SMS and field notifications', '8085', '38ms', 'DEGRADED']
];

function App() {
  const [view, setView] = useState('overview');
  const [incidents, setIncidents] = useState(seedIncidents);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [authenticated, setAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState(window.location.pathname === '/signup' ? 'signup' : 'login');
  const [authEmail, setAuthEmail] = useState(window.location.pathname === '/signup' ? '' : 'demo@mergency.io');
  const [authPassword, setAuthPassword] = useState(window.location.pathname === '/signup' ? '' : 'mergency-demo');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => { if (toast) { const timeout = setTimeout(() => setToast(false), 3800); return () => clearTimeout(timeout); } }, [toast]);
  useEffect(() => {
    const syncAuthMode = () => setAuthMode(window.location.pathname === '/signup' ? 'signup' : 'login');
    window.addEventListener('popstate', syncAuthMode);
    return () => window.removeEventListener('popstate', syncAuthMode);
  }, []);
  const navigate = (next) => { setView(next); setMobileNav(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const declareIncident = (event) => { event.preventDefault(); if (!title.trim()) return; setIncidents([{ id: `INC-${2049 + incidents.length - 4}`, title, priority, status: 'New', units: '0 units', elapsed: '00:00', description: 'Awaiting triage / command channel' }, ...incidents]); setTitle(''); setModalOpen(false); setToast(true); };
  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthError('');
    if (authMode === 'signup') {
      if (!authName.trim() || !authEmail.trim() || !authPassword.trim()) { setAuthError('Complete all fields to create your account.'); return; }
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: authName, email: authEmail, password: authPassword })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Unable to create your account.');
        setAuthError(result.message);
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Unable to reach the registration service.');
      }
      return;
    }
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: authEmail, password: authPassword }) });
      if (!response.ok) throw new Error('invalid');
      const token = await response.json();
      sessionStorage.setItem('mergency_token', token.accessToken);
      window.history.replaceState({}, '', '/');
      setAuthenticated(true);
    } catch {
      if (authEmail === 'demo@mergency.io' && authPassword === 'mergency-demo') setAuthenticated(true);
      else setAuthError('Access denied. Check your operator credentials.');
    }
  };
  if (!authenticated) return <AuthScreen mode={authMode} setMode={(mode) => { setAuthMode(mode); setAuthError(''); setAuthEmail(mode === 'signup' ? '' : 'demo@mergency.io'); setAuthPassword(mode === 'signup' ? '' : 'mergency-demo'); setAuthName(''); window.history.pushState({}, '', mode === 'signup' ? '/signup' : '/'); }} email={authEmail} setEmail={setAuthEmail} password={authPassword} setPassword={setAuthPassword} name={authName} setName={setAuthName} error={authError} onSubmit={submitAuth} />;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
      <div className="brand-lockup"><div className="brand-mark"><span /><span /><span /></div><div><strong>mergency</strong><small>response fabric</small></div></div>
      <div className="environment-pill"><span className="pulse-dot" /> production mesh <b>LIVE</b></div>
      <nav aria-label="Primary navigation"><p className="nav-label">Operations</p><NavButton icon={<LayoutDashboard />} text="Command overview" active={view === 'overview'} onClick={() => navigate('overview')} count="04" /><NavButton icon={<Siren />} text="Active incidents" active={view === 'incidents'} onClick={() => navigate('incidents')} count="04" urgent /><NavButton icon={<Boxes />} text="Resource pool" /><NavButton icon={<MapPinned />} text="Coverage map" /><p className="nav-label architecture-label">Architecture</p><NavButton icon={<Grid2X2 />} text="Service registry" active={view === 'services'} onClick={() => navigate('services')} online /><NavButton icon={<Route />} text="API gateway" active={view === 'gateway'} onClick={() => navigate('gateway')} /><NavButton icon={<KeyRound />} text="Auth & access" /></nav>
      <div className="sidebar-footer"><div className="operator-card"><div className="avatar">CO</div><div><strong>Command operator</strong><span>incident commander</span></div><button className="icon-button">•••</button></div><div className="secure-line"><ShieldCheck size={14} /> JWT session secured <b>8h 42m</b></div></div>
    </aside>
    <main className="main-content"><header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)}><Menu size={18} /></button><div className="breadcrumb"><span>MERGENCY</span><i>/</i><strong>{view === 'overview' ? 'COMMAND OVERVIEW' : view.toUpperCase()}</strong></div><div className="topbar-actions"><span className="sync-status"><span className="pulse-dot" /> All systems synced <time>just now</time></span><button className="notification">◇<b /></button><button className="help-button"><CircleHelp size={14} /></button></div></header>
      {view === 'overview' && <Overview incidents={incidents} navigate={navigate} openModal={() => setModalOpen(true)} />}
      {view === 'incidents' && <Incidents incidents={incidents} openModal={() => setModalOpen(true)} />}
      {view === 'services' && <Services />}
      {view === 'gateway' && <Gateway />}
    </main>
    {modalOpen && <div className="modal-backdrop"><form className="modal" onSubmit={declareIncident}><button type="button" className="modal-close" onClick={() => setModalOpen(false)}><X size={20} /></button><p className="eyebrow">NEW OPERATIONAL EVENT</p><h2>Declare an incident</h2><p>Open a coordinated response channel and begin resource allocation.</p><label>Incident title<input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus placeholder="e.g. West district power outage" /></label><label>Priority<select value={priority} onChange={(e) => setPriority(e.target.value)}><option>HIGH</option><option>CRITICAL</option><option>STANDARD</option></select></label><button className="primary-button full-button">Create incident <ArrowUpRight size={16} /></button></form></div>}
    {toast && <div className="toast"><CheckCircle2 size={18} /><div><strong>Incident declared</strong><small>Command channel is now coordinating the response.</small></div></div>}
  </div>;
}
function NavButton({ icon, text, active, onClick, count, urgent, online }) { return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}><span className="nav-icon">{icon}</span>{text}{count && <span className={`nav-count ${urgent ? 'urgent' : ''}`}>{count}</span>}{online && <span className="status-dot" />}</button>; }
function AuthScreen({ mode, setMode, email, setEmail, password, setPassword, name, setName, error, onSubmit }) {
  const isSignup = mode === 'signup';
  const successfulSignup = isSignup && error.startsWith('Account created successfully');

  return <main className="auth-shell">
    <section className="auth-story">
      <div className="auth-brand"><div className="brand-mark"><span /><span /><span /></div><strong>mergency</strong></div>
      <div className="auth-story-copy">
        <p className="eyebrow">INCIDENT RESPONSE / RESOURCE ALLOCATION</p>
        <h1>When the moment moves fast, <em>coordination</em> moves faster.</h1>
        <p>One operational fabric for the people who keep communities moving through the unexpected.</p>
      </div>
      <div className="auth-story-foot"><span><span className="pulse-dot" /> production mesh / live</span><span>v1.0.0</span></div>
    </section>
    <section className="auth-panel">
      <div className="auth-panel-top">
        <span className="auth-kicker">SECURE COMMAND ACCESS</span>
        <span className="auth-lock"><ShieldCheck size={15} /> JWT protected</span>
      </div>
      <div className="auth-form-wrap">
        <div className="auth-heading">
          <p className="eyebrow">{isSignup ? 'CREATE OPERATOR ACCOUNT' : 'WELCOME BACK, COMMAND'}</p>
          <h2>{isSignup ? 'Join the response fabric.' : 'Sign in to command.'}</h2>
          <p>{isSignup ? 'Create your operator account to access the response network.' : 'Your active incidents are waiting.'}</p>
        </div>
        <form className="auth-form" onSubmit={onSubmit}>
          {isSignup && <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" /></label>}
          <label>Operator email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="operator@mergency.io" autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete={isSignup ? 'new-password' : 'current-password'} /></label>
          {!isSignup && <div className="auth-options"><label className="remember"><input type="checkbox" /> <span>Remember this device</span></label><button type="button">Forgot password?</button></div>}
          {error && <p className={`auth-message ${successfulSignup ? 'success' : ''}`}>{error}</p>}
          <button className="primary-button auth-submit">{isSignup ? 'Create account' : 'Enter command center'} <ArrowUpRight size={16} /></button>
        </form>
        <div className="auth-switch">{isSignup ? 'Already have an account?' : 'New to the response network?'} <button onClick={() => setMode(isSignup ? 'login' : 'signup')}>{isSignup ? 'Sign in' : 'Create operator profile'}</button></div>
        <p className="auth-demo">Demo access: <b>demo@mergency.io</b> / <b>mergency-demo</b></p>
      </div>
      <div className="auth-panel-foot"><span><KeyRound size={13} /> End-to-end access control</span><span>Need help? Contact ops</span></div>
    </section>
  </main>;
}
function Overview({ incidents, navigate, openModal }) { return <section className="view view-active"><div className="page-heading"><div><p className="eyebrow">WEDNESDAY / 23 SEP 2026 / 14:32 UTC</p><h1>Good afternoon, Commander<span>.</span></h1><p className="lede">Four incidents need coordination. Your response network is holding steady.</p></div><button className="primary-button" onClick={openModal}><Plus size={17} /> Declare incident</button></div><div className="metric-grid"><Metric icon={<Siren />} label="Active incidents" value="04" foot="↓ 12% from last 24h" trend="down" /><Metric icon={<Boxes />} label="Units deployed" value="27" suffix="/ 41" foot="↑ 4 since 12:00" trend="up" /><Metric icon={<Clock3 />} label="Avg. response time" value="08:42" suffix=" min" foot="↓ 18 sec better than target" trend="up" /><Metric icon={<CheckCircle2 />} label="Services healthy" value="12" suffix="/ 12" foot="zero degradation" trend="healthy" /></div><div className="content-grid"><section className="panel"><PanelHeader eyebrow="LIVE QUEUE" title="Priority incidents" action="View all" onClick={() => navigate('incidents')} /><IncidentList incidents={incidents.slice(0, 4)} /></section><StatusPanel navigate={navigate} /></div><div className="lower-grid"><ActivityPanel /><ArchitecturePanel /></div></section>; }
function Metric({ icon, label, value, suffix, foot, trend }) { return <article className="metric-card"><div className="metric-top"><span className="metric-label">{label}</span><span className="metric-icon">{icon}</span></div><strong>{value}<small>{suffix}</small></strong><div className="metric-foot"><span className={trend}>{foot}</span><span className={`metric-spark spark-${trend}`} /></div></article>; }
function PanelHeader({ eyebrow, title, action, onClick }) { return <div className="panel-header"><div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{action ? <button className="text-button" onClick={onClick}>{action} <ArrowUpRight size={14} /></button> : null}</div>; }
function IncidentList({ incidents, full = false }) { return <div className={`incident-list ${full ? 'full-list' : ''}`}>{incidents.map((incident) => <div className="incident-row" key={incident.id}><span className={`priority-bar ${incident.priority.toLowerCase()}`} /><div className="incident-main"><strong>{incident.title}</strong><p>{incident.id} · {incident.description}</p></div><div className="incident-meta"><b>{incident.units}</b><span>{incident.elapsed}</span></div><span className={`status-pill ${incident.priority.toLowerCase()}`}>{incident.status}</span></div>)}</div>; }
function StatusPanel({ navigate }) { return <section className="panel status-panel"><PanelHeader eyebrow="SYSTEM PULSE" title="Operational status" /><div className="system-score"><div className="score-ring"><strong>98</strong><span>score</span></div><div><strong>Nominal</strong><p>All critical pathways are responding within SLA.</p></div></div><div className="service-bars">{[['API gateway','100%'],['Service discovery','100%'],['Auth service','99.9%'],['Allocation engine','98.7%']].map(([name, value], i) => <div key={name}><span>{name}</span><b>{value}</b><i><em className={i === 3 ? 'amber' : ''} style={{ width: value }} /></i></div>)}</div><button className="panel-footer-link" onClick={() => navigate('services')}>Open service registry <ChevronRight size={15} /></button></section>; }
function ActivityPanel() { return <section className="panel activity-panel"><PanelHeader eyebrow="EVENT STREAM" title="Recent activity" /><span className="live-label"><span className="pulse-dot" /> LIVE</span><div className="activity-list"><ActivityItem color="blue" text={<><strong>Rescue unit R-14</strong> dispatched to Northbridge flood zone</>} source="Allocation service" time="2 min ago" tag="DISPATCHED" /><ActivityItem color="orange" text={<><strong>Incident INC-2048</strong> escalated to critical priority</>} source="Command service" time="8 min ago" tag="ESCALATED" /><ActivityItem color="green" text={<><strong>Auth service</strong> rotated signing key successfully</>} source="Identity service" time="14 min ago" tag="SECURED" /></div></section>; }
function ActivityItem({ color, text, source, time, tag }) { return <div className="activity-item"><span className={`activity-marker ${color}`} /><div><p>{text}</p><small>{source} <b>·</b> {time}</small></div><span className="activity-tag">{tag}</span></div>; }
function ArchitecturePanel() { return <section className="panel architecture-panel"><PanelHeader eyebrow="SERVICE FABRIC" title="Request path" /><span className="route-latency">42ms avg.</span><div className="route-flow"><RouteNode icon={<ArrowUpRight />} label="Gateway" port=":8080" /><span className="route-arrow">→</span><RouteNode icon={<Grid2X2 />} label="Discovery" port=":8761" /><span className="route-arrow">→</span><RouteNode icon={<Network />} label="Services" port="12 online" /></div><div className="architecture-note"><span>JWT</span> verified at gateway <b>·</b> mTLS between services</div></section>; }
function RouteNode({ icon, label, port }) { return <div className="route-node"><span className="route-icon">{icon}</span><strong>{label}</strong><small>{port}</small></div>; }
function Incidents({ incidents, openModal }) { return <section className="view view-active"><div className="page-heading compact-heading"><div><p className="eyebrow">OPERATIONS / LIVE QUEUE</p><h1>Active incidents<span>.</span></h1><p className="lede">Coordinate priorities, teams, and response windows from one queue.</p></div><button className="primary-button" onClick={openModal}><Plus size={17} /> Declare incident</button></div><section className="panel all-incidents-panel"><div className="filter-row"><div className="filter-tabs"><button className="filter-tab active">All <b>{incidents.length}</b></button><button className="filter-tab">Critical <b>01</b></button><button className="filter-tab">In response <b>02</b></button></div><button className="filter-button"><Activity size={14} /> Filter queue</button></div><IncidentList incidents={incidents} full /></section></section>; }
function Services() { return <section className="view view-active"><div className="page-heading compact-heading"><div><p className="eyebrow">ARCHITECTURE / SERVICE REGISTRY</p><h1>Service discovery<span>.</span></h1><p className="lede">A live map of every service in the response fabric.</p></div><span className="registry-status"><span className="pulse-dot" /> Registry connected</span></div><div className="service-registry-grid">{services.map(([name, desc, port, latency, status]) => <article className="service-card" key={name}><div className="service-card-head"><span className="service-symbol"><Network size={18} /></span><span className={`service-status ${status === 'DEGRADED' ? 'warn' : ''}`}>{status}</span></div><h3>{name}</h3><p>{desc}</p><div className="service-foot"><span>PORT <b>{port}</b></span><span>LATENCY <b>{latency}</b></span></div></article>)}</div></section>; }
function Gateway() { return <section className="view view-active"><div className="page-heading compact-heading"><div><p className="eyebrow">ARCHITECTURE / EDGE ROUTING</p><h1>API gateway<span>.</span></h1><p className="lede">One secure front door for every operational capability.</p></div><button className="primary-button"><RefreshCw size={15} /> Refresh routes</button></div><div className="gateway-layout"><section className="panel gateway-hero"><div className="gateway-hero-top"><span className="large-route-icon"><Route size={22} /></span><div><p className="eyebrow">EDGE ROUTER / GATEWAY-01</p><h2>Traffic is flowing cleanly</h2></div><span className="route-badge">ONLINE</span></div><div className="gateway-stat-row"><div><span>Requests / min</span><strong>1,284</strong></div><div><span>P95 latency</span><strong>42<small>ms</small></strong></div><div><span>Error rate</span><strong>0.08<small>%</small></strong></div></div><div className="traffic-chart"><div className="chart-grid" /><svg viewBox="0 0 700 150" preserveAspectRatio="none"><path d="M0 118 C30 115 35 80 65 94 S105 104 132 72 S160 92 190 78 S225 110 253 67 S294 88 319 52 S350 75 381 62 S420 91 447 44 S477 70 505 54 S535 86 565 46 S602 74 630 39 S670 58 700 22" fill="none" stroke="#f26a3d" strokeWidth="3" /></svg><div className="chart-labels"><span>12:00</span><span>12:30</span><span>13:00</span><span>13:30</span><span>14:00</span><span>NOW</span></div></div></section><section className="panel route-panel"><PanelHeader eyebrow="ACTIVE ROUTES" title="Route table" /><div className="route-table"><div className="route-row route-head"><span>METHOD</span><span>PATH</span><span>SERVICE</span><span>STATUS</span></div>{[['POST','/v1/incidents','incident-service','200 OK'],['GET','/v1/resources','allocation-service','200 OK'],['POST','/v1/dispatch','dispatch-service','202 ACCEPTED'],['GET','/v1/health','all services','200 OK']].map(([method, path, service, status]) => <div className="route-row" key={path}><b className={`method ${method.toLowerCase()}`}>{method}</b><code>{path}</code><span>{service}</span><i>{status}</i></div>)}</div></section></div></section>; }

export default App;
