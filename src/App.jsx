import React, { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Compass, CalendarDays, Settings, Menu, X, Plus,
  ArrowRight, ArrowUpRight, MapPin, Plane, LogOut, ShieldCheck,
  Bot, Users, Wallet, Banknote, Siren, CheckCircle2, Clock3, Trash2,
  Globe2, Sparkles, CircleHelp, LockKeyhole
} from 'lucide-react';
import { supabase } from './supabase';
import AuthPage from './Auth.jsx';

const navigation = [
  { label: 'Overview', path: '/app', icon: LayoutDashboard },
  { label: 'Explore', path: '/app/explore', icon: Compass },
  { label: 'Trip planner', path: '/app/planner', icon: CalendarDays },
  { label: 'Scam Shield', path: '/app/scam-shield', icon: ShieldCheck },
  { label: 'AI travel assistant', path: '/app/assistant', icon: Bot },
  { label: 'Local guides', path: '/app/guides', icon: Users },
  { label: 'Currency', path: '/app/currency', icon: Banknote },
  { label: 'Travel wallet', path: '/app/wallet', icon: Wallet },
  { label: 'Emergency centre', path: '/app/emergency', icon: Siren }
];

const destinations = [
  { name: 'Nairobi', country: 'Kenya', description: 'City culture, food and nearby wildlife', style: 'city' },
  { name: 'Mombasa', country: 'Kenya', description: 'Coastal heritage and ocean views', style: 'coast' },
  { name: 'Cape Town', country: 'South Africa', description: 'Mountain scenery and coastal culture', style: 'mountain' },
  { name: 'Kyoto', country: 'Japan', description: 'Historic streets, gardens and cuisine', style: 'temple' },
  { name: 'Lisbon', country: 'Portugal', description: 'Architecture, viewpoints and food', style: 'city' },
  { name: 'Kigali', country: 'Rwanda', description: 'Green hills and contemporary culture', style: 'mountain' }
];

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false);
      return undefined;
    }
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (!error) setSession(data.session);
      setCheckingSession(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setCheckingSession(false);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session && location.pathname === '/auth') navigate('/app', { replace: true });
  }, [session, location.pathname, navigate]);

  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (!error) navigate('/auth', { replace: true });
  }

  if (checkingSession) return <div className="app-loading"><div className="brand-mark">A</div><b>AVENZA</b><span>Loading your secure workspace…</span></div>;
  if (!session) return location.pathname === '/auth' ? <AuthPage /> : <Landing onStart={() => navigate('/auth')} />;

  const user = session.user;
  const displayName = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Traveller';
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

  return <div className="app-shell">
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
      <Link to="/app" className="brand"><span className="brand-mark">A</span><span><b>AVENZA</b><small>TRAVEL, INTELLIGENTLY</small></span></Link>
      <div className="workspace-label">YOUR WORKSPACE</div>
      <nav className="primary-nav">{navigation.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} end={path === '/app'} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note"><ShieldCheck size={18}/><b>Travel with confidence</b><p>Keep your plans organised and your decisions informed.</p></div>
        <NavLink className="nav-link" to="/app/settings" onClick={() => setMenuOpen(false)}><Settings size={18}/><span>Settings</span></NavLink>
        <div className="profile-mini"><div className="avatar">{initials}</div><div className="profile-copy"><b>{displayName}</b><small>{user.email}</small></div></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="menu-button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu/></button><div className="breadcrumb">AVENZA <span>/</span> <b>Workspace</b></div><div className="top-actions"><span className="status-pill"><i/> Secure session</span><div className="avatar small">{initials}</div></div></header>
      <div className="content"><Routes>
        <Route path="/app" element={<Dashboard user={user}/>}/>
        <Route path="/app/explore" element={<Explore/>}/>
        <Route path="/app/planner" element={<Planner user={user}/>}/>
        <Route path="/app/settings" element={<SettingsPage user={user} signOut={signOut}/>}/>
        <Route path="/app/scam-shield" element={<ComingSoon title="Scam Shield" description="A proper review service is being built. Until it is connected, don't treat this page as an automated scam detector." icon={ShieldCheck}/>}/>
        <Route path="/app/assistant" element={<ComingSoon title="AI travel assistant" description="The assistant will be enabled after a secure server-side AI connection is configured." icon={Bot}/>}/>
        <Route path="/app/guides" element={<ComingSoon title="Local guide marketplace" description="Guide profiles, identity checks, availability and bookings need a verified marketplace backend before listings go live." icon={Users}/>}/>
        <Route path="/app/currency" element={<ComingSoon title="Currency exchange" description="Live exchange rates will appear here once a trusted rates provider is connected. No stale sample rates are shown." icon={Banknote}/>}/>
        <Route path="/app/wallet" element={<ComingSoon title="Travel wallet" description="Secure document storage and payment features are not enabled yet. Do not upload sensitive documents here." icon={Wallet}/>}/>
        <Route path="/app/emergency" element={<ComingSoon title="Emergency centre" description="Country-specific emergency contacts and official travel advisories are being prepared and verified." icon={Siren}/>}/>
        <Route path="*" element={<Dashboard user={user}/>}/>
      </Routes></div>
      <footer className="footer">© {new Date().getFullYear()} AVENZA <span>Explore more. Experience everything.</span><span>Travel thoughtfully.</span></footer>
    </main>
  </div>;
}

function PageHead({ eyebrow, title, description, action }) {
  return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Dashboard({ user }) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    supabase.from('trips').select('id,destination,start_date,end_date,budget,currency,notes,status,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) setError(queryError.message);
      else setTrips(data || []);
      setLoading(false);
    });
    return () => { active = false; };
  }, [user.id]);

  return <>
    <PageHead eyebrow="YOUR TRAVEL OVERVIEW" title={`Welcome, ${user.user_metadata?.display_name?.split(' ')[0] || 'traveller'}.`} description="Your trips, ideas and travel plans — together in one place." action={<Link className="btn btn-gold" to="/app/planner"><Plus size={17}/> Plan a trip</Link>}/>
    <section className="dashboard-hero"><div className="dashboard-hero-copy"><span className="overline"><Globe2 size={15}/> YOUR WORLD, BETTER ORGANISED</span><h2>Make room for<br/><em>the journey.</em></h2><p>Start with a destination. Build a plan that works for you.</p><Link className="btn btn-light" to="/app/explore">Explore destinations <ArrowRight size={16}/></Link></div><div className="hero-decoration"><div className="hero-globe"><Globe2 size={78}/></div><span>DISCOVER</span><span>PLAN</span><span>EXPERIENCE</span></div></section>
    <div className="section-title"><div><div className="eyebrow">YOUR TRAVEL</div><h2>Upcoming trips</h2></div><Link className="text-link" to="/app/planner">Open trip planner <ArrowUpRight size={15}/></Link></div>
    {loading ? <div className="panel empty-state">Loading your trips…</div> : error ? <div className="panel inline-error"><b>Trips could not be loaded.</b><p>{error}</p><small>Check that the AVENZA trips database setup has been completed.</small></div> : trips.length ? <div className="trip-list">{trips.map(trip => <article className="trip-card" key={trip.id}><div className="trip-card-icon"><Plane size={21}/></div><div className="trip-card-main"><b>{trip.destination}</b><span>{trip.start_date || 'Dates not set'}{trip.end_date ? ` — ${trip.end_date}` : ''}</span></div><span className="trip-status">{trip.status || 'Planning'}</span></article>)}</div> : <div className="panel empty-state"><div className="empty-icon"><CalendarDays size={23}/></div><h3>Your first trip starts here</h3><p>Save a destination and dates to start building your travel plans.</p><Link className="btn btn-outline" to="/app/planner"><Plus size={16}/> Create your first trip</Link></div>}
    <div className="section-title"><div><div className="eyebrow">DISCOVER</div><h2>Ideas for your next journey</h2></div><Link className="text-link" to="/app/explore">Explore all <ArrowRight size={15}/></Link></div>
    <div className="destination-grid">{destinations.slice(0, 3).map(place => <DestinationCard key={place.name} place={place}/>)}</div>
    <div className="dashboard-shortcuts"><Link to="/app/scam-shield"><ShieldCheck size={19}/><span><b>Travel safety</b><small>Learn how to check offers and bookings.</small></span><ArrowUpRight size={16}/></Link><Link to="/app/settings"><Settings size={19}/><span><b>Account settings</b><small>Review your profile and sign-in details.</small></span><ArrowUpRight size={16}/></Link></div>
  </>;
}

function DestinationCard({ place }) {
  return <Link to="/app/explore" className={`destination-card ${place.style}`}><span className="destination-country">{place.country}</span><div><h3>{place.name}</h3><p>{place.description}</p></div><span className="destination-arrow"><ArrowUpRight size={17}/></span></Link>;
}

function Explore() {
  const [search, setSearch] = useState('');
  const filtered = destinations.filter(place => `${place.name} ${place.country} ${place.description}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageHead eyebrow="DISCOVER THE WORLD" title="Find your next somewhere." description="Explore a starting collection of destinations and save an idea in your trip planner."/><div className="searchbar"><Compass size={18}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search destinations or experiences"/></div><div className="destination-grid explore-grid">{filtered.map(place => <DestinationCard key={place.name} place={place}/>)}</div>{!filtered.length && <div className="panel empty-state">No destinations match that search.</div>}<p className="data-note">Destination collection is an editorial starting point, not a live travel advisory or booking feed.</p></>;
}

function Planner({ user }) {
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [notes, setNotes] = useState('');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadTrips() {
    const { data, error: loadError } = await supabase.from('trips').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (loadError) setError(loadError.message);
    else setTrips(data || []);
    setLoading(false);
  }
  useEffect(() => { loadTrips(); }, [user.id]);

  async function saveTrip(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    if (startDate && endDate && endDate < startDate) {
      setError('The return date must be on or after the departure date.');
      return;
    }
    setSaving(true);
    const { data, error: saveError } = await supabase.from('trips').insert({
      user_id: user.id,
      destination: destination.trim(),
      start_date: startDate || null,
      end_date: endDate || null,
      budget: budget ? Number(budget) : null,
      currency,
      notes: notes.trim() || null,
      status: 'Planning'
    }).select().single();
    if (saveError) setError(saveError.message);
    else {
      setTrips(current => [data, ...current]);
      setDestination('');
      setStartDate('');
      setEndDate('');
      setBudget('');
      setNotes('');
      setMessage('Trip saved to your AVENZA account.');
    }
    setSaving(false);
  }

  async function deleteTrip(id) {
    const { error: deleteError } = await supabase.from('trips').delete().eq('id', id).eq('user_id', user.id);
    if (deleteError) setError(deleteError.message);
    else setTrips(current => current.filter(trip => trip.id !== id));
  }

  return <><PageHead eyebrow="YOUR PERSONAL ITINERARY" title="Trip planner" description="Save real trip details to your AVENZA account. You can update or remove them any time."/><div className="planner-layout"><form className="panel planner-form" onSubmit={saveTrip}><h2>Create a trip</h2><label>Destination<input required maxLength={120} value={destination} onChange={event => setDestination(event.target.value)} placeholder="e.g. Mombasa, Kenya"/></label><div className="form-row"><label>Departure date<input type="date" value={startDate} onChange={event => setStartDate(event.target.value)}/></label><label>Return date<input type="date" value={endDate} min={startDate || undefined} onChange={event => setEndDate(event.target.value)}/></label></div><div className="form-row"><label>Budget estimate<input type="number" min="0" step="0.01" value={budget} onChange={event => setBudget(event.target.value)} placeholder="Optional"/></label><label>Currency<select value={currency} onChange={event => setCurrency(event.target.value)}>{['USD','KES','EUR','GBP','TZS','UGX','RWF','ZAR','JPY'].map(code => <option key={code}>{code}</option>)}</select></label></div><label>Notes<textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={2000} placeholder="What would you like to do? Any details to remember?"/></label>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<button className="btn btn-gold" type="submit" disabled={saving}>{saving ? 'Saving trip…' : <><Plus size={16}/> Save trip</>}</button></form><section className="panel saved-trips"><div className="panel-head"><div><div className="eyebrow">YOUR ACCOUNT</div><h2>Saved trips</h2></div><CalendarDays size={20}/></div>{loading ? <p className="muted">Loading saved trips…</p> : error && !trips.length ? <p className="form-error">Database setup may be required: {error}</p> : trips.length ? trips.map(trip => <article className="saved-trip" key={trip.id}><div><b>{trip.destination}</b><small>{trip.start_date || 'Dates flexible'}{trip.end_date ? ` – ${trip.end_date}` : ''}</small>{trip.budget !== null && <small>Budget: {trip.currency} {Number(trip.budget).toLocaleString()}</small>}{trip.notes && <p>{trip.notes}</p>}</div><button className="icon-button delete-trip" type="button" aria-label={`Delete trip to ${trip.destination}`} onClick={() => deleteTrip(trip.id)}><Trash2 size={16}/></button></article>) : <div className="empty-state compact"><CalendarDays size={22}/><b>No trips saved yet</b><p>Your saved trips will appear here.</p></div>}</section></div></>;
}

function SettingsPage({ user, signOut }) {
  const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Traveller';
  return <><PageHead eyebrow="ACCOUNT & SECURITY" title="Settings" description="Your AVENZA account information and sign-in controls."/><section className="panel settings-panel"><div className="settings-profile"><div className="avatar large">{name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase()}</div><div><h2>{name}</h2><p>{user.email}</p></div></div><div className="settings-details"><div><span>Account type</span><b>{user.user_metadata?.role === 'guide' ? 'Local guide' : 'Traveller'}</b></div><div><span>Country</span><b>{user.user_metadata?.country || 'Not provided'}</b></div><div><span>Email confirmation</span><b>{user.email_confirmed_at ? 'Confirmed' : 'Pending'}</b></div><div><span>Member since</span><b>{user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</b></div></div><div className="security-note"><LockKeyhole size={18}/><p>Your account is protected by Supabase authentication. AVENZA staff will never ask you to share your password or verification code.</p></div><button className="btn btn-outline signout-button" onClick={signOut}><LogOut size={16}/> Sign out</button></section></>;
}

function ComingSoon({ title, description, icon: Icon }) {
  return <><PageHead eyebrow="AVENZA PLATFORM" title={title} description={description}/><section className="panel coming-soon"><div className="coming-icon"><Icon size={27}/></div><h2>Being built properly</h2><p>This feature is not active yet. We have removed placeholder results and controls so the platform is clear about what is available.</p><Link className="btn btn-outline" to="/app"><ArrowRight size={16}/> Back to overview</Link></section></>;
}

function Landing({ onStart }) {
  return <main className="public-shell"><header className="public-nav"><Link to="/" className="brand"><span className="brand-mark">A</span><span><b>AVENZA</b><small>TRAVEL, INTELLIGENTLY</small></span></Link><button className="btn btn-outline" onClick={onStart}>Sign in <ArrowUpRight size={16}/></button></header><section className="public-hero"><div className="eyebrow">A MORE THOUGHTFUL WAY TO TRAVEL</div><h1>Go further.<br/><em>Feel prepared.</em></h1><p>One place to organise your journeys, keep important details together and make more informed travel decisions.</p><button className="btn btn-gold" onClick={onStart}>Create your account <ArrowRight size={17}/></button><div className="public-trust"><span><ShieldCheck size={16}/> Account-secured</span><span><CalendarDays size={16}/> Personal trip planning</span><span><Globe2 size={16}/> Built for global travel</span></div></section><footer className="public-footer">© {new Date().getFullYear()} AVENZA <span>Explore more. Experience everything.</span></footer></main>;
}

export default App;
