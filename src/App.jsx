import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Compass, ShieldCheck, Bot, MapPinned, Users, MessageCircle,
  Wallet, Banknote, Siren, CalendarDays, Settings, Search, Bell, Menu, X,
  ArrowUpRight, ArrowRight, Star, MapPin, Clock3, Plus, Send, Sparkles,
  CheckCircle2, ShieldAlert, Globe2, Plane, ChevronRight, LockKeyhole,
  Languages, SlidersHorizontal, CircleHelp, LogOut, CreditCard, BriefcaseBusiness
} from 'lucide-react';
import { supabase } from './supabase';
import AuthPage from './Auth.jsx';
const nav = [
  ['Overview','/app',LayoutDashboard], ['Explore','/app/explore',Compass],
  ['Scam Shield','/app/scam-shield',ShieldCheck], ['AI Assistant','/app/assistant',Bot],
  ['Trip planner','/app/planner',CalendarDays], ['Find local guides','/app/guides',Users],
  ['Messages','/app/messages',MessageCircle], ['Currency','/app/currency',Banknote],
  ['Travel wallet','/app/wallet',Wallet], ['Emergency centre','/app/emergency',Siren]
];
const guides = [
  {name:'Amina Wanjiku',city:'Nairobi, Kenya',tag:'Culture & city tours',langs:'English · Swahili',price:'$38 / tour',rating:'4.9',reviews:84,initials:'AW',verified:true},
  {name:'Daniel Otieno',city:'Mombasa, Kenya',tag:'Coast & history',langs:'English · Swahili · French',price:'$52 / tour',rating:'4.8',reviews:61,initials:'DO',verified:true},
  {name:'Grace Njeri',city:'Kigali, Rwanda',tag:'Food & local experiences',langs:'English · French',price:'$44 / tour',rating:'5.0',reviews:39,initials:'GN',verified:true}
];
const destinations = [
  {name:'Nairobi',country:'Kenya',detail:'Urban culture · Wildlife · Food',temp:'24°',tone:'city'},
  {name:'Mombasa',country:'Kenya',detail:'Coast · History · Beaches',temp:'29°',tone:'coast'},
  {name:'Cape Town',country:'South Africa',detail:'Nature · Food · Adventure',temp:'22°',tone:'mountain'},
  {name:'Kyoto',country:'Japan',detail:'Culture · Heritage · Cuisine',temp:'16°',tone:'temple'}
];

function App(){
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    supabase.auth.getSession()
      .then(({ data }) => {
        if (active) {
          setSession(data.session);
          setAuthLoading(false);
        }
      })
      .catch(() => {
        if (active) setAuthLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session && location.pathname === '/auth') {
      navigate('/app', { replace: true });
    }
  }, [session, location.pathname, navigate]);

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    navigate('/auth', { replace: true });
  }

  const [menuOpen,setMenuOpen]=useState(false);
  const [toast,setToast]=useState('');
  const [activeGuide,setActiveGuide]=useState(guides[0]);
  const [messages,setMessages]=useState([{from:'guide',text:'Hello! Thanks for reaching out. What kind of Nairobi experience are you looking for?'}]);
  const [draft,setDraft]=useState('');
  const [amount,setAmount]=useState('100');
  const [from,setFrom]=useState('USD');
  const [to,setTo]=useState('KES');
  const [query,setQuery]=useState('');
  const [plan,setPlan]=useState('Plus');
  const [tripSaved,setTripSaved]=useState(false);
  const [scamText,setScamText]=useState('');
  const [scamResult,setScamResult]=useState(false);
  const notify=(s)=>{setToast(s);setTimeout(()=>setToast(''),3000)};
  const sendMessage=()=>{if(!draft.trim())return;setMessages(m=>[...m,{from:'you',text:draft.trim()}]);setDraft('');notify('Message added to this demo conversation.')};
  const rate=useMemo(()=>({USD:129.4,EUR:140.2,GBP:164.8,KES:1,UGX:.034,RWF:.10,TZS:.050,ZAR:7.1,JPY:.87}),[]);
  const converted=Number(amount||0)*(rate[from]||1)/(rate[to]||1);
  const filteredGuides=guides.filter(g=>(g.name+' '+g.city+' '+g.tag+' '+g.langs).toLowerCase().includes(query.toLowerCase()));
  const openChat=(g)=>{setActiveGuide(g);setMessages([{from:'guide',text:`Hello! I'm ${g.name}. What would you like to know about my tours?`}]);notify(`Conversation opened with ${g.name}.`)};
  const accountName = session?.user.user_metadata?.display_name || session?.user.email?.split('@')[0] || 'Traveller';
  const accountInitials = accountName.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();

  if (authLoading) {
    return <div className="auth-page"><section className="auth-card"><h1>AVENZA</h1><p>Preparing your travel workspace…</p></section></div>;
  }

  if (!session) {
    return location.pathname === '/auth'
      ? <AuthPage />
      : <Landing onStart={() => navigate('/auth')} />;
  }

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark">A</div><div><b>AVENZA</b><small>TRAVEL, INTELLIGENTLY</small></div><button className="mobile-close" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(([label,path,Icon])=><NavLink key={path} to={path} end={path==='/app'} onClick={()=>setMenuOpen(false)} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon size={18}/><span>{label}</span>{label==='Messages'&&<i className="nav-dot"/>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="upgrade-mini"><Sparkles size={17}/><b>Travel with more confidence</b><p>Unlock advanced travel intelligence.</p><NavLink to="/app/plans">Explore plans <ArrowUpRight size={14}/></NavLink></div><NavLink className="nav-link" to="/app/settings"><Settings size={18}/> Settings</NavLink><div className="profile-mini"><div className="avatar">{accountInitials}</div><div><b>{accountName}</b><small>{session.user.email}</small></div><ChevronRight size={16}/></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="menu-button" onClick={()=>setMenuOpen(true)}><Menu/></button><div className="breadcrumb">AVENZA <span>/</span> <b>Travel workspace</b></div><div className="top-actions"><span className="status-pill"><i/> Signed in</span><button className="icon-button" onClick={()=>notify('You are all caught up.')}><Bell size={18}/></button><div className="avatar small">{accountInitials}</div></div></header>
      <div className="content"><Routes>
        <Route path="/auth" element={<AuthPage/>}/>
        <Route path="/" element={<Landing onStart={()=>location.href='#/auth'} />}/>
        <Route path="/app" element={<Dashboard notify={notify}/>}/>
        <Route path="/app/explore" element={<Explore/>}/>
        <Route path="/app/scam-shield" element={<ScamShield text={scamText} setText={setScamText} result={scamResult} setResult={setScamResult}/>}/>
        <Route path="/app/assistant" element={<Assistant/>}/>
        <Route path="/app/planner" element={<Planner saved={tripSaved} setSaved={setTripSaved} notify={notify}/>}/>
        <Route path="/app/guides" element={<Guides list={filteredGuides} query={query} setQuery={setQuery} openChat={openChat}/>}/>
        <Route path="/app/messages" element={<Messages guide={activeGuide} messages={messages} draft={draft} setDraft={setDraft} send={sendMessage}/>}/>
        <Route path="/app/currency" element={<Currency amount={amount} setAmount={setAmount} from={from} setFrom={setFrom} to={to} setTo={setTo} converted={converted}/>}/>
        <Route path="/app/wallet" element={<WalletPage/>}/>
        <Route path="/app/emergency" element={<Emergency/>}/>
        <Route path="/app/plans" element={<Plans plan={plan} setPlan={setPlan}/>}/>
        <Route path="/app/settings" element={<SettingsPage user={session.user} signOut={signOut}/>}/>
        <Route path="/app/admin" element={<Admin/>}/>
        <Route path="*" element={<Dashboard notify={notify}/>}/>
      </Routes></div>
      <footer className="footer">© 2026 AVENZA <span>Explore more. Experience everything.</span><span>Help centre · Privacy · Terms</span></footer>
    </main>
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function PageHead({eyebrow,title,desc,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Dashboard({notify}){return <><PageHead eyebrow="YOUR TRAVEL OVERVIEW" title="Your journey, at a glance." desc="A calmer, smarter way to prepare for wherever you're going." action={<button className="btn btn-gold" onClick={()=>location.hash='#/app/planner'}><Plus size={16}/> Plan a trip</button>}/>
  <section className="hero-banner"><div className="hero-copy"><span className="overline"><Sparkles size={14}/> YOUR TRAVEL COMPANION</span><h2>See the world.<br/><em>Feel prepared.</em></h2><p>Plan thoughtfully, understand local places and connect with people who know them best.</p><button className="btn btn-light" onClick={()=>location.hash='#/app/explore'}>Explore destinations <ArrowRight size={16}/></button></div><div className="hero-orbit"><div className="orbit-ring"/><div className="orbit-core"><Globe2 size={58}/></div><span className="orbit-label label-one">DISCOVER</span><span className="orbit-label label-two">CONNECT</span><span className="orbit-label label-three">GO CONFIDENTLY</span></div></section>
  <div className="section-title"><div><div className="eyebrow">YOUR TOOLS</div><h2>Travel essentials</h2></div><span className="muted">Everything in one place</span></div>
  <div className="tool-grid">
    <ToolCard icon={ShieldCheck} title="Scam Shield" text="Review suspicious offers and learn what to watch for." path="/app/scam-shield" tone="gold"/>
    <ToolCard icon={Bot} title="Ask Avenza" text="Get help understanding your destination." path="/app/assistant" tone="blue"/>
    <ToolCard icon={Users} title="Find local guides" text="Meet local experts and plan an experience." path="/app/guides" tone="green"/>
    <ToolCard icon={Banknote} title="Currency exchange" text="Estimate what your money converts to." path="/app/currency" tone="purple"/>
  </div>
  <div className="section-title"><div><div className="eyebrow">INSPIRATION</div><h2>Places worth discovering</h2></div><a href="#/app/explore" className="text-link">View destinations <ArrowRight size={15}/></a></div>
  <div className="destination-grid">{destinations.slice(0,3).map(d=><DestinationCard key={d.name} d={d}/>)}</div>
  <div className="bottom-grid"><div className="panel"><div className="panel-head"><div><div className="eyebrow">TRIP OVERVIEW</div><h3>Your next adventure</h3></div><CalendarDays size={19}/></div><div className="empty-trip"><div className="empty-icon"><Plane size={22}/></div><b>Your next trip starts here</b><p>Create an itinerary and keep the important details together.</p><a href="#/app/planner" className="text-link">Create a trip <ArrowRight size={14}/></a></div></div><div className="panel safety-panel"><div className="panel-head"><div><div className="eyebrow">TRAVEL SMART</div><h3>A little preparation goes far</h3></div><ShieldCheck size={19}/></div><p>Check local guidance, confirm who you're booking with and understand payment terms before committing.</p><a href="#/app/scam-shield" className="text-link">Open Scam Shield <ArrowRight size={14}/></a></div></div>
</>}
function ToolCard({icon:Icon,title,text,path,tone}){return <a className="tool-card" href={path}><div className={`tool-icon ${tone}`}><Icon size={20}/></div><div><b>{title}</b><p>{text}</p></div><ArrowUpRight className="tool-arrow" size={17}/></a>}
function DestinationCard({d}){return <a href="#/app/explore" className={`destination-card ${d.tone}`}><div className="destination-top"><span>{d.country}</span><span className="weather">{d.temp}</span></div><div><h3>{d.name}</h3><p>{d.detail}</p></div><span className="destination-arrow"><ArrowUpRight size={17}/></span></a>}
function Explore(){const [term,setTerm]=useState('');const list=destinations.filter(d=>(d.name+d.country+d.detail).toLowerCase().includes(term.toLowerCase()));return <><PageHead eyebrow="DISCOVER THE WORLD" title="Where to next?" desc="Explore destinations with practical context, local insight and thoughtful travel ideas."/><div className="searchbar"><Search size={18}/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search countries, cities or experiences"/></div><div className="filter-row"><span className="filter-chip active">All destinations</span><span className="filter-chip">Culture</span><span className="filter-chip">Nature</span><span className="filter-chip">Food</span><span className="filter-chip">Adventure</span></div><div className="destination-grid explore-grid">{list.map(d=><DestinationCard key={d.name} d={d}/>)}</div><div className="notice"><Globe2 size={18}/><span>Destination facts, local rules and safety guidance should be checked against current official sources before travel.</span></div></>}
function ScamShield({text,setText,result,setResult}){return <><PageHead eyebrow="TRAVEL WITH AWARENESS" title="Scam Shield" desc="Understand common warning signs before you pay, book or share personal information."/><div className="shield-hero"><div className="shield-big"><ShieldCheck size={34}/></div><div><h2>Pause. Check. Then decide.</h2><p>Use this space to review a message, offer or situation for potential red flags.</p></div></div><div className="two-col"><div className="panel"><h3>Review a suspicious offer</h3><p className="muted">Paste a message or describe what happened. Remove private information first.</p><textarea value={text} onChange={e=>{setText(e.target.value);setResult(false)}} placeholder="Paste a message, booking offer or payment request…"/><button className="btn btn-gold" onClick={()=>setResult(true)} disabled={!text.trim()}><Sparkles size={16}/> Review warning signs</button>{result&&<div className="result-box"><b><ShieldAlert size={17}/> Demo review only</b><p>This prototype does not connect to a live AI analysis service yet. Check the sender independently, compare the offer with official channels, avoid rushed payments and verify booking details before proceeding.</p></div>}</div><div className="panel"><h3>Common warning signs</h3>{['Pressure to pay immediately','Requests to pay outside a trusted booking platform','Prices far below comparable offers','Unverifiable contact or business details','Requests for passwords, codes or sensitive documents'].map(x=><div className="check-row" key={x}><ShieldAlert size={16}/>{x}</div>)}</div></div><div className="notice"><CircleHelp size={18}/> Avenza flags potential risks; it cannot guarantee that a person, listing or payment is safe or fraudulent.</div></>}
function Assistant(){const [q,setQ]=useState('');const [items,setItems]=useState([{who:'ai',text:'Hello. I can help you prepare for a destination, understand local customs, compare options and think through travel questions. What are you planning?'}]);return <><PageHead eyebrow="YOUR TRAVEL COMPANION" title="Ask Avenza" desc="A place for travel questions, planning help and local context."/><div className="chat-layout"><div className="chat-main"><div className="chat-messages">{items.map((m,i)=><div className={`chat-bubble ${m.who}`} key={i}><div className="chat-avatar">{m.who==='ai'?<Sparkles size={16}/>: 'LB'}</div><p>{m.text}</p></div>)}</div><div className="chat-input"><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&q.trim()&& (setItems(v=>[...v,{who:'you',text:q},{who:'ai',text:'This is a front-end preview. Connect a secure server-side AI endpoint to enable live, destination-aware answers.'}]),setQ(''))} placeholder="Ask about your destination…"/><button className="btn btn-gold" onClick={()=>{if(q.trim()){setItems(v=>[...v,{who:'you',text:q},{who:'ai',text:'This is a front-end preview. Connect a secure server-side AI endpoint to enable live, destination-aware answers.'}]);setQ('')}}}><Send size={16}/></button></div></div><div className="panel suggestion-panel"><h3>Try asking</h3>{['What should I know before visiting Nairobi?','How do I use local public transport?','What local customs should I understand?','Help me plan a relaxed day.'].map(s=><button key={s} onClick={()=>setQ(s)}>{s}<ArrowUpRight size={14}/></button>)}</div></div></>}
function Planner({saved,setSaved,notify}){const [destination,setDestination]=useState('Nairobi, Kenya');const [days,setDays]=useState('4');const [budget,setBudget]=useState('800');const [interests,setInterests]=useState('Culture, food and local experiences');return <><PageHead eyebrow="PLAN WITH PURPOSE" title="Build your journey." desc="Bring your dates, budget and interests together in one flexible itinerary."/><div className="two-col planner-layout"><div className="panel"><h3>Trip details</h3><label>Destination<input value={destination} onChange={e=>setDestination(e.target.value)}/></label><div className="form-row"><label>Number of days<input type="number" min="1" value={days} onChange={e=>setDays(e.target.value)}/></label><label>Budget (USD)<input type="number" value={budget} onChange={e=>setBudget(e.target.value)}/></label></div><label>What are you interested in?<textarea value={interests} onChange={e=>setInterests(e.target.value)}/></label><button className="btn btn-gold" onClick={()=>{setSaved(true);notify('Trip draft saved in this demo.')}}><Sparkles size={16}/> Create itinerary draft</button></div><div className="panel itinerary-preview"><div className="eyebrow">ITINERARY PREVIEW</div><h3>{destination||'Your destination'}</h3><p className="muted">{days} days · ${budget} budget · {interests}</p><div className="timeline"><div><b>Day 1 · Arrive & orient</b><p>Settle in, confirm transport and explore nearby.</p></div><div><b>Day 2 · Discover local culture</b><p>Choose a guided experience and a local food stop.</p></div><div><b>Day 3 · Explore at your pace</b><p>Visit a key attraction and leave room for surprises.</p></div></div>{saved&&<div className="success-line"><CheckCircle2 size={16}/> Draft saved in this preview.</div>}<small className="muted">Example structure only. Live AI itinerary generation and bookings are not connected yet.</small></div></div></>}
function Guides({list,query,setQuery,openChat}){return <><PageHead eyebrow="MEET THE PEOPLE WHO KNOW" title="Find your local guide." desc="Discover local knowledge, compare experiences and speak with guides before requesting a booking." action={<button className="btn btn-outline" onClick={()=>alert('Guide registration will be available when accounts and verification are connected.')}><BriefcaseBusiness size={16}/> Become a guide</button>}/><div className="searchbar"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search guide, destination, language or tour type"/><SlidersHorizontal size={18}/></div><div className="filter-row"><span className="filter-chip active">All guides</span><span className="filter-chip">Verified</span><span className="filter-chip">Available soon</span><span className="filter-chip">Culture</span><span className="filter-chip">Food</span></div><div className="guide-grid">{list.map(g=><div className="guide-card" key={g.name}><div className="guide-card-top"><div className="guide-avatar">{g.initials}</div><span className="verified"><CheckCircle2 size={14}/> Verified profile</span></div><h3>{g.name}</h3><div className="guide-location"><MapPin size={14}/>{g.city}</div><p className="guide-tag">{g.tag}</p><div className="guide-meta"><span><Languages size={14}/>{g.langs}</span><span><Star size={14} fill="currentColor"/>{g.rating} ({g.reviews})</span></div><div className="guide-card-bottom"><b>{g.price}</b><button className="btn btn-gold btn-small" onClick={()=>openChat(g)}><MessageCircle size={14}/> Message</button></div></div>)}</div><div className="notice"><ShieldCheck size={18}/> Guide cards are sample profiles for this prototype, not real people or verified providers. Real identity and credential checks must be completed before issuing badges.</div></>}
function Messages({guide,messages,draft,setDraft,send}){return <><PageHead eyebrow="YOUR CONVERSATIONS" title="Messages" desc="Talk through the details before requesting a local experience."/><div className="messages-layout"><div className="conversation-list"><div className="eyebrow">CONVERSATIONS</div><div className="conversation active"><div className="guide-avatar small-avatar">{guide.initials}</div><div><b>{guide.name}</b><small>{guide.city}</small></div></div><div className="muted tiny">Your other conversations will appear here.</div></div><div className="conversation-window"><div className="conversation-head"><div className="guide-avatar small-avatar">{guide.initials}</div><div><b>{guide.name}</b><small>{guide.city}</small></div><span className="verified"><CheckCircle2 size={13}/> Demo profile</span></div><div className="chat-messages">{messages.map((m,i)=><div className={`chat-bubble ${m.from==='you'?'you':'ai'}`} key={i}><div className="chat-avatar">{m.from==='you'?'LB':guide.initials}</div><p>{m.text}</p></div>)}</div><div className="chat-input"><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Write a message…"/><button className="btn btn-gold" onClick={send}><Send size={16}/></button></div></div></div></>}
function Currency({amount,setAmount,from,setFrom,to,setTo,converted}){const currencies=['USD','EUR','GBP','KES','UGX','TZS','RWF','ZAR','JPY'];return <><PageHead eyebrow="KNOW BEFORE YOU EXCHANGE" title="Currency, made clearer." desc="Estimate conversions and understand the difference between indicative rates and the cash rate offered to you."/><div className="currency-layout"><div className="currency-card"><div className="currency-heading"><div><div className="eyebrow">CURRENCY CONVERTER</div><h2>Make the numbers make sense.</h2></div><div className="currency-symbol"><Banknote size={25}/></div></div><label>You send<input className="amount-input" type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)}/></label><div className="currency-selects"><label>From<select value={from} onChange={e=>setFrom(e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label><button className="swap" onClick={()=>{setFrom(to);setTo(from)}}>⇄</button><label>To<select value={to} onChange={e=>setTo(e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label></div><div className="conversion-result"><small>ESTIMATED RECIPIENT AMOUNT</small><strong>{converted.toLocaleString(undefined,{maximumFractionDigits:2})} <span>{to}</span></strong><p>Illustrative preview rate. Connect a live exchange-rate provider for current rates.</p></div><div className="notice"><CircleHelp size={16}/> Banks and exchange providers may apply their own rates and fees. Confirm the final amount before exchanging.</div></div><div className="panel rate-info"><h3>Exchange smarter</h3><div className="rate-row"><CheckCircle2 size={16}/> Compare the rate offered with an independent reference rate.</div><div className="rate-row"><CheckCircle2 size={16}/> Ask about commission and additional fees.</div><div className="rate-row"><CheckCircle2 size={16}/> Count the money and request a receipt.</div><div className="rate-row"><CheckCircle2 size={16}/> Use authorised exchange providers.</div><div className="rate-note">Rates in this preview are illustrative only and must not be used for an actual exchange.</div></div></div></>}
function WalletPage(){return <><PageHead eyebrow="KEEP THE DETAILS TOGETHER" title="Your travel wallet." desc="A central place for your trip documents, bookings and spending records."/><div className="wallet-stats"><div className="stat-card"><span>TRIP BUDGET</span><b>$1,500</b><small>Example budget</small></div><div className="stat-card"><span>SPENT SO FAR</span><b>$420</b><small>Example expenses</small></div><div className="stat-card"><span>REMAINING</span><b>$1,080</b><small>Illustrative balance</small></div></div><div className="two-col"><div className="panel"><h3>Travel documents</h3>{['Passport details','Travel insurance','Flight confirmations','Accommodation bookings'].map(x=><div className="file-row" key={x}><LockKeyhole size={17}/><span>{x}</span><span className="muted">Not added</span></div>)}<button className="btn btn-outline" onClick={()=>alert('Secure document upload will be connected with private storage.')}> <Plus size={16}/> Add document</button></div><div className="panel"><h3>Recent expenses</h3><div className="expense-row"><span>Transport</span><b>$35</b></div><div className="expense-row"><span>Food</span><b>$48</b></div><div className="expense-row"><span>Activities</span><b>$75</b></div><p className="muted tiny">Sample entries only. No real spending is stored.</p></div></div></>}
function Emergency(){return <><PageHead eyebrow="HELP WHEN IT MATTERS" title="Emergency centre." desc="Find the right official help and prepare important information before you need it."/><div className="emergency-banner"><Siren size={26}/><div><b>Immediate danger?</b><p>Contact the local emergency service for your current location. Do not rely on this demo app as an emergency dispatch service.</p></div></div><div className="tool-grid"><ToolCard icon={BriefcaseBusiness} title="Embassy information" text="Find your country's official diplomatic support." path="/app/explore" tone="blue"/><ToolCard icon={MapPin} title="Nearby medical help" text="Look up hospitals and clinics using verified local sources." path="/app/explore" tone="green"/><ToolCard icon={Languages} title="Emergency phrases" text="Prepare simple phrases to ask for help." path="/app/assistant" tone="purple"/><ToolCard icon={ShieldCheck} title="Travel safety guidance" text="Review practical steps for common disruptions." path="/app/scam-shield" tone="gold"/></div></>}
function Plans({plan,setPlan}){return <><PageHead eyebrow="AVENZA MEMBERSHIP" title="Travel with more confidence." desc="Choose the level of travel intelligence and convenience that fits your journeys."/><div className="plans-grid">{[{name:'Explorer',price:'Free',features:['Destination essentials','Basic scam awareness','Limited AI questions','Basic trip planning']},{name:'Plus',price:'$5.99 / month',features:['Expanded AI assistance','Advanced scam review','Trip planning tools','Currency and budget tools','Guide messaging and booking tools']},{name:'Premium',price:'$11.99 / month',features:['Everything in Plus','Offline destination guides','Multiple trip management','Advanced alerts','Priority AI allowance']}].map(p=><div className={`plan-card ${plan===p.name?'selected':''}`} key={p.name}>{p.name==='Plus'&&<span className="popular">POPULAR</span>}<h3>{p.name}</h3><strong>{p.price}</strong><ul>{p.features.map(f=><li key={f}><CheckCircle2 size={15}/>{f}</li>)}</ul><button className={plan===p.name?'btn btn-gold':'btn btn-outline'} onClick={()=>setPlan(p.name)}>{plan===p.name?'Selected':'Choose '+p.name}</button></div>)}</div><p className="muted tiny">Demo pricing only. Checkout, subscription entitlements, taxes and billing are not connected.</p></>}
function SettingsPage({user,signOut}){const displayName=user.user_metadata?.display_name||user.email?.split('@')[0]||'Traveller';return <><PageHead eyebrow="YOUR ACCOUNT" title="Settings" desc="View your account details and manage your sign-in session."/><div className="panel settings-panel"><h3>Account information</h3><div className="check-row"><b>Name</b><span>{displayName}</span></div><div className="check-row"><b>Email</b><span>{user.email}</span></div><div className="check-row"><b>Country</b><span>{user.user_metadata?.country||'Not provided'}</span></div><div className="check-row"><b>Account type</b><span>{user.user_metadata?.role==='guide'?'Local guide':'Traveller'}</span></div><div className="check-row"><b>Account created</b><span>{user.created_at?new Date(user.created_at).toLocaleDateString(): '—'}</span></div><div className="check-row"><b>Email confirmed</b><span>{user.email_confirmed_at?'Yes':'Pending'}</span></div><h3 style={{marginTop:24}}>Security</h3><p className="muted">Your account is managed through Supabase authentication. Never share your password or sign-in codes.</p><button className="btn btn-outline" onClick={signOut}><LogOut size={16}/> Sign out</button></div></>}
function Admin(){return <><PageHead eyebrow="PLATFORM OPERATIONS" title="Admin overview." desc="The future control room for trust, safety and marketplace operations."/><div className="wallet-stats"><div className="stat-card"><span>GUIDE APPLICATIONS</span><b>—</b><small>Awaiting backend</small></div><div className="stat-card"><span>OPEN REPORTS</span><b>—</b><small>Awaiting backend</small></div><div className="stat-card"><span>ACTIVE BOOKINGS</span><b>—</b><small>Awaiting backend</small></div></div><div className="panel"><h3>Admin capabilities planned</h3>{['Review guide identity and credentials','Approve, reject or request more information','Moderate scam and community reports','Manage users and account restrictions','Review bookings, refunds and disputes','Manage subscription plans and platform settings'].map(x=><div className="check-row" key={x}><CheckCircle2 size={16}/>{x}</div>)}</div></>}
function Landing({onStart}){return <div className="landing"><div className="landing-nav"><div className="brand"><div className="brand-mark">A</div><b>AVENZA</b></div><button className="btn btn-gold" onClick={onStart}>Open preview <ArrowRight size={16}/></button></div><div className="landing-hero"><div className="eyebrow">A MORE THOUGHTFUL WAY TO TRAVEL</div><h1>Explore more.<br/><em>Experience everything.</em></h1><p>Travel intelligence, trusted local connections and practical guidance — together in one place.</p><button className="btn btn-gold" onClick={onStart}>Explore Avenza <ArrowRight size={16}/></button></div><div className="landing-features"><span><ShieldCheck/> Travel with awareness</span><span><Users/> Meet local guides</span><span><Globe2/> Understand every destination</span></div></div>}
export default App;
