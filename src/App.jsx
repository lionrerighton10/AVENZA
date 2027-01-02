import React, { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Compass, CalendarDays, Settings, Menu, X, Plus,
  ArrowRight, ArrowUpRight, MapPin, Plane, LogOut, ShieldCheck,
  Bot, Users, Wallet, Banknote, Siren, CheckCircle2, Clock3, Trash2,
  Globe2, Sparkles, CircleHelp, LockKeyhole, Send, RotateCcw, ArrowLeftRight, RefreshCw, TrendingUp
} from 'lucide-react';
import { supabase } from './supabase';
import AuthPage from './Auth.jsx';

const navigation = [
  { label: 'Overview', path: '/app', icon: LayoutDashboard },
  { label: 'Explore', path: '/app/explore', icon: Compass },
  { label: 'Trip planner', path: '/app/planner', icon: CalendarDays },
  { label: 'Flights', path: '/app/flights', icon: Plane },
  { label: 'Scam Shield', path: '/app/scam-shield', icon: ShieldCheck },
  { label: 'AI travel assistant', path: '/app/assistant', icon: Bot },
  { label: 'Local guides', path: '/app/guides', icon: Users },
  { label: 'Currency', path: '/app/currency', icon: Banknote },
  { label: 'Travel wallet', path: '/app/wallet', icon: Wallet },
  { label: 'Emergency centre', path: '/app/emergency', icon: Siren }
];

const destinations = [
  { name: 'Nairobi', airport: 'NBO', highlights: ['Nairobi National Park', 'Giraffe Centre', 'Karen Blixen Museum'], photo: { file: 'Buffalo Nairobi Skyline Savannah Kenya May19 R1600769.jpg', author: 'Tagooty', licence: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }, country: 'Kenya', description: 'City culture, food and nearby wildlife', style: 'city' },
  { name: 'Mombasa', airport: 'MBA', highlights: ['Fort Jesus', 'Old Town walk', 'Beaches at Nyali and Diani'], photo: { file: 'Fort Jesus, Mombasa.png', author: 'Shellsofafricasafaris.com', licence: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }, country: 'Kenya', description: 'Coastal heritage and ocean views', style: 'coast' },
  { name: 'Cape Town', airport: 'CPT', highlights: ['Table Mountain', 'Bo-Kaap', 'Cape Point'], photo: { file: 'Waiting Sunset Table Mountain Cape Town South Africa Luca Galuzzi 2004.JPG', author: 'Luca Galuzzi, galuzzi.it', licence: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5/' }, country: 'South Africa', description: 'Mountain scenery and coastal culture', style: 'mountain' },
  { name: 'Kyoto', airport: 'KIX', highlights: ['Fushimi Inari shrine', 'Kiyomizu-dera temple', 'Arashiyama'], photo: { file: 'Kiyomizu-dera, Kyoto, November 2016 -01.jpg', author: 'Martin Falbisoner', licence: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }, country: 'Japan', description: 'Historic streets, gardens and cuisine', style: 'temple' },
  { name: 'Lisbon', airport: 'LIS', highlights: ['Alfama district', 'Belém Tower', 'Tram 28'], photo: { file: 'Alfama-CCBY.jpg', author: 'Miguel Vieira', licence: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' }, country: 'Portugal', description: 'Architecture, viewpoints and food', style: 'city' },
  { name: 'Kigali', airport: 'KGL', highlights: ['Kigali Genocide Memorial', 'Kimironko Market', 'Inema Arts Center'], photo: { file: 'Kigali2018Cropped.jpg', author: 'Adrien K', licence: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' }, country: 'Rwanda', description: 'Green hills and contemporary culture', style: 'mountain' }
];

const featuredPlaces = [
  { name: 'Nairobi National Park', city: 'Nairobi, Kenya', kind: 'Wildlife park', description: 'A remarkable safari landscape just beyond the city skyline.', style: 'mountain', photo: { file: 'Nairobi National Park, Kenya.jpg', author: 'Cactus0625', licence: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' } },
  { name: 'Diani Beach', city: 'Kwale County, Kenya', kind: 'Beach', description: 'White-sand coastline, warm Indian Ocean water and palms.', style: 'coast', photo: { file: 'Diani Beach, Mombasa, Kenya.jpg', author: 'Ninara', licence: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' } },
  { name: 'Table Mountain', city: 'Cape Town, South Africa', kind: 'Mountain', description: 'Iconic summit views over the city and Atlantic coastline.', style: 'temple', photo: { file: 'Waiting Sunset Table Mountain Cape Town South Africa Luca Galuzzi 2004.JPG', author: 'Luca Galuzzi, galuzzi.it', licence: 'CC BY-SA 2.5', url: 'https://creativecommons.org/licenses/by-sa/2.5/' } }
];

const picksUrl = 'https://raw.githubusercontent.com/lionrerighton10/AVENZA/main/data/destinations.json';
const photoOf = place => place.image || (place.photo ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(place.photo.file) + '?width=900' : '');

// The six places chosen each day by the AI. The built-in lists show until they load, or if there are none.
function useDailyPicks() {
  const [picks, setPicks] = useState(null);
  useEffect(() => {
    fetch(picksUrl)
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data?.cities?.length === 3 && data?.places?.length === 3) setPicks(data); })
      .catch(() => {});
  }, []);
  return { cities: picks?.cities || destinations.slice(0, 3), places: picks?.places || featuredPlaces };
}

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
  if (user.user_metadata?.role === 'guide') return <GuideWorkspace user={user} signOut={signOut}/>;

  return <div className="app-shell no-sidebar">
    <main className="main-area">
      <header className="topbar">
        <Link to="/app" className="topbar-brand"><span className="brand-mark">A</span><b>AVENZA</b></Link>
        <div className="breadcrumb"><span>Your journey</span></div>
        <div className="top-actions">
          <span className="status-pill"><i/> Secure session</span>
          <NavLink to="/app/settings" className="top-profile" aria-label="Open profile"><div className="avatar small">{initials}</div></NavLink>
        </div>
      </header>
      <div className="content"><Routes>
        <Route path="/app" element={<Dashboard user={user}/>}/>
        <Route path="/app/explore" element={<Explore/>}/>
        <Route path="/app/planner" element={<Planner user={user}/>}/>
        <Route path="/app/flights" element={<Flights/>}/>
        <Route path="/app/settings" element={<SettingsPage user={user} signOut={signOut}/>}/>
        <Route path="/app/scam-shield" element={<ScamShield/>}/>
        <Route path="/app/assistant" element={<TravelAssistant user={user}/>}/>
        <Route path="/app/guides" element={<GuideMarketplace user={user}/>}/>
        <Route path="/app/currency" element={<CurrencyExchange/>}/>
        <Route path="/app/wallet" element={<TravelWallet user={user}/>}/>
        <Route path="/app/emergency" element={<ComingSoon title="Emergency centre" description="Country-specific emergency contacts and official travel advisories are being prepared and verified." icon={Siren}/>}/>
        <Route path="*" element={<Dashboard user={user}/>}/>
      </Routes></div>
      <footer className="footer">© {new Date().getFullYear()} AVENZA <span>Explore more. Experience everything.</span><span>Travel thoughtfully.</span></footer>
      <nav className="bottom-navigation" aria-label="Main navigation">
        <NavLink to="/app" end><LayoutDashboard size={20}/><span>Home</span></NavLink>
        <NavLink to="/app/explore"><Compass size={20}/><span>Explore</span></NavLink>
        <NavLink to="/app/flights"><Plane size={20}/><span>Flights</span></NavLink>
        <NavLink to="/app/assistant"><Bot size={20}/><span>AI</span></NavLink>
        <NavLink to="/app/planner"><CalendarDays size={20}/><span>Trips</span></NavLink>
        <NavLink to="/app/wallet"><Wallet size={20}/><span>Wallet</span></NavLink>
      </nav>
    </main>
  </div>;
}




function ScamShield() {
  const [message,setMessage]=useState('');
  const [website,setWebsite]=useState('');
  const [destination,setDestination]=useState('');
  const [result,setResult]=useState(null);
  const checks=[
    {label:'Urgent pressure or threats',pattern:/urgent|immediately|act now|last chance|account.*blocked|limited time/i},
    {label:'Requests for private codes or credentials',pattern:/password|pin|one.time password|otp|verification code|login details|bank details/i},
    {label:'Unusual payment requests',pattern:/gift card|crypto|wire transfer|send money|pay outside|deposit.*personal|mpesa.*number/i},
    {label:'Unexpected prize or reward',pattern:/you have won|winner|claim your prize|free gift|selected/i},
    {label:'Unverified booking or guide claims',pattern:/pay now|booking fee|private guide|exclusive deal|special offer|no receipt/i}
  ];
  function analyseMessage() {
    const value=message.trim(); if(!value)return;
    const matches=checks.filter(x=>x.pattern.test(value)).map(x=>x.label);
    setResult({type:'message',matches,summary:matches.length?'This message contains warning signs worth checking.':'No common warning phrases were detected. That does not prove the message is safe.'});
  }
  function analyseWebsite() {
    const raw=website.trim(); if(!raw)return;
    let parsed;
    try{parsed=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);}catch{setResult({type:'website',matches:['The address could not be read as a valid website URL.'],summary:'Check the spelling and enter the website address again.'});return;}
    const host=parsed.hostname.toLowerCase(),matches=[];
    if(parsed.protocol!=='https:')matches.push('The address does not use HTTPS encryption.');
    if(/\b(pay|secure|verify|booking|support|official|login)[-.]/i.test(host))matches.push('The domain uses wording sometimes copied by impersonation sites. This alone does not prove fraud.');
    if(host.split('.').length>4)matches.push('The address has an unusually complex subdomain structure.');
    if(/xn--/.test(host))matches.push('The domain uses internationalised encoding; check carefully for lookalike characters.');
    setResult({type:'website',matches,summary:matches.length?'Some URL signals deserve a closer look.':'No basic URL warning signs were detected. This is not a reputation or malware scan.'});
  }
  const hints=[
    {title:'Accommodation and rental listings',detail:'Check that the property exists, compare photos across trusted listings, and keep payment and communication within the booking platform.'},
    {title:'Unofficial guides and tour sellers',detail:'Verify the operator through an independently found official contact. Confirm inclusions, meeting point and total cost before agreeing.'},
    {title:'Transport and activity pricing',detail:'Agree the fare or full activity price in advance and confirm any extra charges before starting.'},
    {title:'Impersonation and payment messages',detail:'Do not share PINs, passwords or one-time codes. Verify payment status inside your own official account or app, not from a screenshot.'}
  ];
  return <div className="page scam-page">
    <div className="page-heading"><div><span className="eyebrow">Travel protection</span><h1>Scam Shield</h1><p>Spot warning signs before they spoil your trip.</p></div><div className="scam-shield-mark"><ShieldCheck size={23}/><span>Stay alert</span></div></div>
    <section className="scam-hero"><div className="scam-hero-copy"><span className="eyebrow">A safer way to travel</span><h2>Pause. Check. Then decide.</h2><p>Review suspicious messages and website addresses, and learn common travel scam patterns. Scam Shield highlights warning signs — it cannot confirm that something is genuine or fraudulent.</p></div><div className="scam-hero-art"><div className="scam-orbit orbit-one"/><div className="scam-orbit orbit-two"/><div className="scam-shield-large"><ShieldCheck size={54}/></div></div></section>
    <div className="scam-tools-grid">
      <section className="scam-tool-card"><div className="scam-tool-heading"><span className="scam-tool-icon"><Send size={18}/></span><div><h3>Message checker</h3><p>Review a suspicious SMS, email or chat message.</p></div></div><label htmlFor="scam-message">Paste the message</label><textarea id="scam-message" value={message} onChange={e=>{setMessage(e.target.value);setResult(null);}} placeholder="Paste the message here. Remove names, phone numbers and private details first." rows={5}/><button className="primary-button scam-check-button" type="button" disabled={!message.trim()} onClick={analyseMessage}>Check warning signs <ArrowRight size={16}/></button></section>
      <section className="scam-tool-card"><div className="scam-tool-heading"><span className="scam-tool-icon"><Globe2 size={18}/></span><div><h3>Website checker</h3><p>Look for basic warning signs in a website address.</p></div></div><label htmlFor="scam-website">Website address</label><input id="scam-website" value={website} onChange={e=>{setWebsite(e.target.value);setResult(null);}} placeholder="example.com"/><button className="primary-button scam-check-button" type="button" disabled={!website.trim()} onClick={analyseWebsite}>Review website address <ArrowRight size={16}/></button><p className="scam-field-note">This checks the URL format only — it does not visit or certify the website.</p></section>
    </div>
    {result&&<section className="scam-result-panel"><div className="scam-result-heading"><ShieldCheck size={20}/><div><b>{result.type==='message'?'Message review':result.type==='website'?'Website address review':'Destination checklist'}</b><p>{result.summary}</p></div></div>{result.matches.length?<ul>{result.matches.map(item=><li key={item}>{item}</li>)}</ul>:<p>No common warning signs were found in this basic check.</p>}<p className="scam-result-foot">Never send money or share private codes because someone is pressuring you. Verify independently using contact details you find yourself.</p></section>}
    <section className="scam-destination-section"><div className="scam-section-heading"><div><span className="eyebrow">Destination awareness</span><h2>Common travel scam patterns</h2><p>Use these checks wherever your trip takes you.</p></div></div><div className="scam-pattern-grid">{hints.map((hint,index)=><article className="scam-pattern-card" key={hint.title}><span className="scam-pattern-index">0{index+1}</span><h3>{hint.title}</h3><p>{hint.detail}</p></article>)}</div></section>
    <section className="scam-destination-search"><div><span className="eyebrow">Plan ahead</span><h2>Know what to watch for at your destination</h2><p>Enter a city or country to prepare a safety checklist. This initial version provides general travel checks, not live incident reports.</p></div><div className="scam-destination-input"><input aria-label="Destination" value={destination} onChange={e=>setDestination(e.target.value)} placeholder="e.g. Nairobi, Kenya"/><button className="primary-button" type="button" disabled={!destination.trim()} onClick={()=>setResult({type:'destination',matches:hints.map(x=>x.title),summary:'Safety checklist for '+destination.trim()+': verify accommodation and tour operators, agree transport prices, and independently confirm payment requests.'})}>Prepare checklist <ArrowRight size={16}/></button></div></section>
    <p className="scam-disclaimer"><CircleHelp size={15}/> Scam Shield is an early warning tool, not a guarantee or a substitute for official travel advice. These are basic local checks; AI-powered analysis and verified live destination reports will be connected in the next phase.</p>
  </div>;
}

function GuideWorkspace({ user, signOut }) {
  const [profile,setProfile]=useState(null),[experiences,setExperiences]=useState([]),[availability,setAvailability]=useState([]);
  const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[uploading,setUploading]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[requests,setRequests]=useState([]);
  const [form,setForm]=useState({display_name:user.user_metadata?.display_name||'',country:user.user_metadata?.country||'Kenya',city:'',bio:'',languages:'English, Swahili',experience_years:'0',specialties:''});
  const [experience,setExperience]=useState({title:'',description:'',location:'',duration_hours:'2',price:'0',currency:'KES',group_size:'6',category:'Culture'});
  const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  useEffect(()=>{let active=true;Promise.all([
    supabase.from('guide_profiles').select('*').eq('user_id',user.id).maybeSingle(),
    supabase.from('guide_experiences').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),
    supabase.from('guide_availability').select('*').eq('user_id',user.id).order('weekday')
  ]).then(async ([p,e,a])=>{if(!active)return;if(p.error)setError(p.error.message);if(p.data){setProfile(p.data);setForm({display_name:p.data.display_name||'',country:p.data.country||'Kenya',city:p.data.city||'',bio:p.data.bio||'',languages:(p.data.languages||[]).join(', '),experience_years:String(p.data.experience_years??0),specialties:(p.data.specialties||[]).join(', ')});}if(e.error)setError(e.error.message);else setExperiences(e.data||[]);if(a.error)setError(a.error.message);else setAvailability(a.data||[]);if(p.data?.id){const {data:b,error:be}=await supabase.from('guide_booking_requests').select('*, guide_experiences(title,location,currency,price)').eq('guide_id',p.data.id).order('created_at',{ascending:false});if(be)setError(be.message);else setRequests(b||[]);}setLoading(false);});return()=>{active=false};},[user.id]);
  function change(key,value){setForm(current=>({...current,[key]:value}));}
  async function uploadImages(files,folder){const uploaded=[];for(const file of Array.from(files||[])){if(!file.type.startsWith('image/')||file.size>5*1024*1024)throw new Error('Choose image files up to 5 MB each.');const safe=file.name.toLowerCase().replace(/[^a-z0-9.-]/g,'-');const path=user.id+'/'+folder+'/'+crypto.randomUUID()+'-'+safe;const {error:uploadError}=await supabase.storage.from('guide-media').upload(path,file,{contentType:file.type});if(uploadError)throw uploadError;uploaded.push(supabase.storage.from('guide-media').getPublicUrl(path).data.publicUrl);}return uploaded;}
  async function saveProfile(event){event.preventDefault();setSaving(true);setMessage('');setError('');const payload={user_id:user.id,display_name:form.display_name.trim(),country:form.country.trim(),city:form.city.trim(),bio:form.bio.trim(),languages:form.languages.split(',').map(x=>x.trim()).filter(Boolean),experience_years:Number(form.experience_years||0),specialties:form.specialties.split(',').map(x=>x.trim()).filter(Boolean),updated_at:new Date().toISOString()};const {data,error:saveError}=await supabase.from('guide_profiles').upsert(payload,{onConflict:'user_id'}).select().single();if(saveError)setError(saveError.message);else{setProfile(data);setMessage('Your guide profile has been saved.');}setSaving(false);}
  async function uploadAvatar(file){if(!file)return;setUploading(true);setError('');try{const urls=await uploadImages([file],'profile');const {data,error:saveError}=await supabase.from('guide_profiles').update({photo_url:urls[0]}).eq('user_id',user.id).select().single();if(saveError)throw saveError;setProfile(data);setMessage('Profile photo updated.');}catch(e){setError(e.message||'Photo upload failed.');}setUploading(false);}
  async function createExperience(event){event.preventDefault();setError('');setMessage('');if(!profile?.id){setError('Save your guide profile first.');return;}setSaving(true);try{const files=document.getElementById('guide-experience-photos')?.files;const photos=await uploadImages(files,'experiences');const payload={...experience,guide_id:profile.id,user_id:user.id,duration_hours:Number(experience.duration_hours),price:Number(experience.price),group_size:Number(experience.group_size),photo_urls:photos};const {data,error:createError}=await supabase.from('guide_experiences').insert(payload).select().single();if(createError)throw createError;setExperiences(current=>[data,...current]);setExperience({title:'',description:'',location:form.city||'',duration_hours:'2',price:'0',currency:'KES',group_size:'6',category:'Culture'});const input=document.getElementById('guide-experience-photos');if(input)input.value='';setMessage('Experience saved as a draft.');}catch(e){setError(e.message||'Could not save experience.');}setSaving(false);}
  async function togglePublished(item){const {data,error:updateError}=await supabase.from('guide_experiences').update({is_published:!item.is_published,updated_at:new Date().toISOString()}).eq('id',item.id).select().single();if(updateError)setError(updateError.message);else setExperiences(current=>current.map(x=>x.id===item.id?data:x));}
  async function removeExperience(item){const {error:deleteError}=await supabase.from('guide_experiences').delete().eq('id',item.id);if(deleteError)setError(deleteError.message);else setExperiences(current=>current.filter(x=>x.id!==item.id));}
  async function toggleDay(day){if(!profile?.id){setError('Save your guide profile first.');return;}const existing=availability.find(x=>x.weekday===day);const result=existing?await supabase.from('guide_availability').update({is_available:!existing.is_available}).eq('id',existing.id).select().single():await supabase.from('guide_availability').insert({guide_id:profile.id,user_id:user.id,weekday:day,start_time:'09:00',end_time:'17:00',is_available:true}).select().single();if(result.error)setError(result.error.message);else setAvailability(current=>existing?current.map(x=>x.id===existing.id?result.data:x):[...current,result.data]);}
  async function changeHours(day,field,value){const item=availability.find(x=>x.weekday===day);if(!item)return;const {data,error:saveError}=await supabase.from('guide_availability').update({[field]:value}).eq('id',item.id).select().single();if(saveError)setError(saveError.message);else setAvailability(current=>current.map(x=>x.id===item.id?data:x));}
  async function respondToRequest(item,status){const {data,error:updateError}=await supabase.from('guide_booking_requests').update({status,updated_at:new Date().toISOString()}).eq('id',item.id).select().single();if(updateError)setError(updateError.message);else setRequests(current=>current.map(x=>x.id===item.id?{...x,...data}:x));}
  const complete=Boolean(profile?.display_name&&profile?.city&&profile?.bio);
  return <div className="guide-shell">
    <header className="guide-topbar"><Link to="/app" className="brand"><span className="brand-mark">A</span><span><b>AVENZA</b><small>Guide studio</small></span></Link><div className="guide-account"><span>{user.email}</span><button className="btn btn-outline" onClick={signOut}><LogOut size={15}/> Sign out</button></div></header>
    <main className="guide-content">
      <div className="guide-welcome"><div><div className="eyebrow">AVENZA for local guides</div><h1>Show travellers<br/><em>what makes your place special.</em></h1><p>Add real photos, create experiences and choose the days you can welcome guests.</p></div><div className="guide-welcome-icon"><Compass size={54}/></div></div>
      <div className="guide-progress-row"><div><span className="eyebrow">Your setup</span><h2>Guide studio</h2><p>Build your listing step by step. Nothing is publicly listed until you publish it.</p></div><div className="guide-progress"><div className={complete?'complete':''}><span>{complete?'✓':'1'}</span><small>Profile</small></div><i/><div className={experiences.length?'complete':''}><span>{experiences.length?'✓':'2'}</span><small>Experiences</small></div><i/><div className={availability.length?'complete':''}><span>{availability.length?'✓':'3'}</span><small>Availability</small></div><i/><div><span>4</span><small>Review</small></div></div></div>
      {error&&<p className="form-error guide-alert" role="alert">{error}</p>}{message&&<p className="form-success guide-alert" role="status">{message}</p>}
      {loading?<div className="panel empty-state">Loading your guide studio…</div>:<>
        <section className="guide-section"><div className="guide-section-heading"><div><div className="eyebrow">Step 1 · your identity</div><h2>Profile and photos</h2><p>Help travellers recognise you and understand your local expertise.</p></div></div>
          <div className="guide-layout"><form className="panel guide-profile-form" onSubmit={saveProfile}>
            <div className="guide-photo-row"><div className="guide-avatar">{profile?.photo_url?<img src={profile.photo_url} alt="Your guide profile"/>:<Users size={30}/>}</div><div><b>Profile photo</b><p>JPG, PNG or WebP, up to 5 MB.</p><label className="btn btn-outline guide-upload-label">{uploading?'Uploading…':'Upload photo'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e=>uploadAvatar(e.target.files?.[0])}/></label></div></div>
            <label>Public name<input required maxLength="100" value={form.display_name} onChange={e=>change('display_name',e.target.value)} placeholder="How travellers should know you"/></label>
            <div className="form-row"><label>Country<input required maxLength="80" value={form.country} onChange={e=>change('country',e.target.value)}/></label><label>City or area<input required maxLength="100" value={form.city} onChange={e=>change('city',e.target.value)} placeholder="e.g. Kerugoya"/></label></div>
            <label>About you<textarea required maxLength="1200" value={form.bio} onChange={e=>change('bio',e.target.value)} placeholder="Share your local knowledge and what guests can discover with you."/></label>
            <label>Languages <span className="field-hint">Separate with commas</span><input value={form.languages} onChange={e=>change('languages',e.target.value)}/></label>
            <div className="form-row"><label>Years of experience<input type="number" min="0" max="80" value={form.experience_years} onChange={e=>change('experience_years',e.target.value)}/></label><label>Specialties <span className="field-hint">Comma-separated</span><input value={form.specialties} onChange={e=>change('specialties',e.target.value)} placeholder="Culture, food, nature"/></label></div>
            <button className="btn btn-gold" type="submit" disabled={saving}>{saving?'Saving…':<><CheckCircle2 size={16}/> Save profile</>}</button>
          </form><aside className="guide-side"><section className="panel guide-status-card"><div className="eyebrow">Profile status</div><div className="guide-status-line"><span className={complete?'status-dot ready':'status-dot'}/><b>{complete?'Profile details saved':'Profile not complete'}</b></div><p>{complete?'Your profile details are saved.':'Complete your name, location and introduction.'}</p><div className="guide-status-foot"><ShieldCheck size={17}/><span>Verification is required before public listing.</span></div></section><section className="guide-tip"><Sparkles size={19}/><div><b>Use authentic photos</b><p>Only upload photos you have permission to use. Avoid sharing private contact or identity details.</p></div></section></aside></div>
        </section>
        <section className="guide-section"><div className="guide-section-heading"><div><div className="eyebrow">Step 2 · what guests can do</div><h2>Your experiences</h2><p>Create walking tours, food experiences, cultural visits, nature outings and more.</p></div></div>
          <div className="guide-experience-grid"><form className="panel guide-profile-form" onSubmit={createExperience}><h3>Create an experience</h3>
            <label>Experience title<input required maxLength="120" value={experience.title} onChange={e=>setExperience({...experience,title:e.target.value})} placeholder="e.g. Local food and market walk"/></label>
            <label>Description<textarea required maxLength="1500" value={experience.description} onChange={e=>setExperience({...experience,description:e.target.value})} placeholder="What will guests see and do?"/></label>
            <label>Meeting area<input required value={experience.location} onChange={e=>setExperience({...experience,location:e.target.value})} placeholder="Town, landmark or meeting area"/></label>
            <div className="form-row"><label>Category<select value={experience.category} onChange={e=>setExperience({...experience,category:e.target.value})}>{['Culture','Food','Nature','Walking tour','History','Adventure','Photography','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label>Duration (hours)<input type="number" min="0.5" max="168" step="0.5" value={experience.duration_hours} onChange={e=>setExperience({...experience,duration_hours:e.target.value})}/></label></div>
            <div className="form-row"><label>Price per guest<input type="number" min="0" step="1" value={experience.price} onChange={e=>setExperience({...experience,price:e.target.value})}/></label><label>Currency<select value={experience.currency} onChange={e=>setExperience({...experience,currency:e.target.value})}>{['KES','USD','EUR','GBP','TZS','UGX'].map(x=><option key={x}>{x}</option>)}</select></label></div>
            <label>Maximum group size<input type="number" min="1" max="100" value={experience.group_size} onChange={e=>setExperience({...experience,group_size:e.target.value})}/></label>
            <label>Experience photos <span className="field-hint">Multiple images, up to 5 MB each</span><input id="guide-experience-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple/></label>
            <button className="btn btn-gold" type="submit" disabled={saving||!profile?.id}>{saving?'Saving…':<><Plus size={16}/> Save experience draft</>}</button>
          </form><div className="guide-experience-list">{experiences.length===0?<div className="panel empty-state"><div className="empty-icon"><Compass size={23}/></div><h3>No experiences yet</h3><p>Your saved experiences will appear here. Add photos to make each listing vivid.</p></div>:experiences.map(item=><article className="panel guide-experience-card" key={item.id}>{item.photo_urls?.length>0&&<div className="guide-experience-photos">{item.photo_urls.slice(0,3).map((url,i)=><img key={url} src={url} alt={item.title+' photo '+(i+1)}/>)}</div>}<div className="guide-experience-meta"><span>{item.category}</span><span>{item.duration_hours} hours</span><span>{item.group_size} guests max</span></div><h3>{item.title}</h3><p>{item.description}</p><b>{item.currency} {Number(item.price).toLocaleString()} <small>/ guest</small></b><div className="guide-experience-actions"><button className="btn btn-outline" onClick={()=>togglePublished(item)}>{item.is_published?'Unpublish':'Publish listing'}</button><button className="text-link" onClick={()=>removeExperience(item)}>Delete</button></div></article>)}</div></div>
        </section>
        <section className="guide-section"><div className="guide-section-heading"><div><div className="eyebrow">Step 3 · when you can host</div><h2>Weekly availability</h2><p>Choose the days you are generally available and set your local hours.</p></div></div>
          <div className="panel guide-availability">{weekdays.map((day,index)=>{const item=availability.find(x=>x.weekday===index);return <div className="guide-day-row" key={day}><label className="guide-day-toggle"><input type="checkbox" checked={Boolean(item?.is_available)} onChange={()=>toggleDay(index)}/><b>{day}</b></label>{item?.is_available?<div className="guide-time-fields"><label>From<input type="time" value={item.start_time?.slice(0,5)||'09:00'} onChange={e=>changeHours(index,'start_time',e.target.value)}/></label><label>To<input type="time" value={item.end_time?.slice(0,5)||'17:00'} onChange={e=>changeHours(index,'end_time',e.target.value)}/></label></div>:<span className="muted">Unavailable</span>}</div>})}</div>
        </section>
        <section className="guide-section"><div className="guide-section-heading"><div><div className="eyebrow">Step 4 · guest enquiries</div><h2>Booking requests</h2><p>Review dates and group sizes, then accept or decline each request.</p></div></div>
          <div className="guide-request-list">{requests.length===0?<div className="panel empty-state"><div className="empty-icon"><CalendarDays size={23}/></div><h3>No booking requests yet</h3><p>When travellers request one of your published experiences, it will appear here.</p></div>:requests.map(item=><article className="panel guide-request-card" key={item.id}><div className="guide-request-heading"><div><span className="eyebrow">{item.guide_experiences?.title||'Experience request'}</span><h3>{new Date(item.requested_date+'T00:00:00').toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</h3></div><span className={'request-status '+item.status}>{item.status}</span></div><p><b>{item.guest_count}</b> guest(s) · {item.guide_experiences?.location||'Meeting point to confirm'}</p>{item.message&&<blockquote>{item.message}</blockquote>}{item.status==='pending'&&<div className="guide-experience-actions"><button className="btn btn-gold" onClick={()=>respondToRequest(item,'accepted')}>Accept request</button><button className="btn btn-outline" onClick={()=>respondToRequest(item,'declined')}>Decline</button></div>}</article>)}</div>
        </section>
      </>}
    </main><footer className="footer">© {new Date().getFullYear()} AVENZA <span>Guide workspace</span><span>Travel thoughtfully.</span></footer>
  </div>;
}
function PageHead({ eyebrow, title, description, action }) {
  return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}


function GuideMarketplace({user}) {
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[search,setSearch]=useState(''),[selected,setSelected]=useState(null);
  const [date,setDate]=useState(''),[guests,setGuests]=useState('1'),[message,setMessage]=useState(''),[feedback,setFeedback]=useState(''),[error,setError]=useState('');
  useEffect(()=>{let active=true;supabase.from('guide_experiences').select('*, guide_profiles!inner(id,display_name,country,city,bio,languages,specialties,experience_years,photo_url,verification_status)').eq('is_published',true).eq('guide_profiles.verification_status','verified').order('created_at',{ascending:false}).then(({data,error:e})=>{if(!active)return;if(e)setError(e.message);else setItems(data||[]);setLoading(false);});return()=>{active=false};},[]);
  const filtered=items.filter(x=>[x.title,x.description,x.location,x.category,x.guide_profiles?.display_name,x.guide_profiles?.city,x.guide_profiles?.country].join(' ').toLowerCase().includes(search.toLowerCase()));
  async function requestBooking(event){event.preventDefault();if(!selected)return;setError('');setFeedback('');const weekday=new Date(date+'T00:00:00').getDay();const {data:slots,error:slotError}=await supabase.from('guide_availability').select('start_time,end_time').eq('guide_id',selected.guide_id).eq('weekday',weekday).eq('is_available',true).maybeSingle();if(slotError){setError(slotError.message);return;}if(!slots){setError('This guide is not available on that day. Please choose another date.');return;}const {error:e}=await supabase.from('guide_booking_requests').insert({experience_id:selected.id,guide_id:selected.guide_id,traveller_id:user.id,requested_date:date,guest_count:Number(guests),message:message.trim()});if(e)setError(e.message);else{setFeedback('Your request has been sent. The guide can now review it in their workspace.');setSelected(null);setDate('');setGuests('1');setMessage('');}}
  return <><PageHead eyebrow="Local experiences" title="Meet the people who know the place." description="Explore experiences offered by verified local guides. Booking requests are sent directly through AVENZA."/>
    <div className="searchbar"><Compass size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a place, guide or experience"/></div>
    {error&&<p className="form-error" role="alert">{error}</p>}{feedback&&<p className="form-success" role="status">{feedback}</p>}
    {loading?<div className="panel empty-state">Loading verified guide experiences…</div>:filtered.length?<div className="marketplace-grid">{filtered.map(item=><article className="panel marketplace-card" key={item.id}><div className="marketplace-gallery">{item.photo_urls?.length?item.photo_urls.slice(0,3).map((url,i)=><img src={url} alt={item.title+' '+(i+1)} key={url}/>):<div className="marketplace-placeholder"><Compass size={32}/><span>Local experience</span></div>}</div><div className="marketplace-card-body"><div className="guide-experience-meta"><span>{item.category}</span><span>{item.duration_hours} hours</span></div><h2>{item.title}</h2><p>{item.description}</p><div className="marketplace-guide"><div className="marketplace-guide-avatar">{item.guide_profiles?.photo_url?<img src={item.guide_profiles.photo_url} alt={item.guide_profiles.display_name}/>:<Users size={18}/>}</div><div><b>{item.guide_profiles?.display_name}</b><small><MapPin size={12}/> {item.guide_profiles?.city}, {item.guide_profiles?.country}</small></div><span className="verified-label"><ShieldCheck size={14}/> Verified</span></div><div className="marketplace-card-foot"><b>{item.currency} {Number(item.price).toLocaleString()} <small>/ guest</small></b><button className="btn btn-gold" onClick={()=>setSelected(item)}>Request booking</button></div></div></article>)}</div>:<div className="panel empty-state"><div className="empty-icon"><Users size={23}/></div><h3>No verified experiences available yet</h3><p>Published listings appear here after the guide has completed verification.</p></div>}
    {selected&&<div className="booking-modal-backdrop" role="presentation" onClick={()=>setSelected(null)}><section className="panel booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" onClick={e=>e.stopPropagation()}><button className="icon-button booking-close" onClick={()=>setSelected(null)} aria-label="Close">×</button><div className="eyebrow">Booking request</div><h2 id="booking-title">{selected.title}</h2><p>Choose a preferred date and group size. This sends a request, not a confirmed booking.</p><form className="guide-profile-form" onSubmit={requestBooking}><label>Preferred date<input required type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={e=>setDate(e.target.value)}/></label><label>Number of guests<input required type="number" min="1" max={selected.group_size} value={guests} onChange={e=>setGuests(e.target.value)}/></label><label>Message to the guide<textarea maxLength="800" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Any details the guide should know?"/></label><button className="btn btn-gold" type="submit">Send booking request</button></form></section></div>}
  </>;
}



function TravelWallet({ user }) {
  const [transactions,setTransactions]=useState([]);
  const [budgets,setBudgets]=useState([]);
  const [goals,setGoals]=useState([]);
  const [trips,setTrips]=useState([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [tab,setTab]=useState('activity');
  const [entry,setEntry]=useState({transaction_type:'expense',amount:'',currency:'KES',category:'Food',description:'',transaction_date:new Date().toISOString().slice(0,10),trip_id:''});
  const [budget,setBudget]=useState({name:'Trip spending',amount:'',currency:'KES',start_date:new Date().toISOString().slice(0,10),end_date:'',trip_id:''});
  const [goal,setGoal]=useState({name:'Next adventure',target_amount:'',saved_amount:'0',currency:'KES',target_date:''});
  const currencies=['KES','USD','EUR','GBP','TZS','UGX','RWF','ZAR','JPY','CAD','AUD'];
  const categories=['Food','Accommodation','Transport','Activities','Shopping','Flights','Health','Other'];
  async function loadWallet(){
    setLoading(true);setError('');
    const results=await Promise.all([
      supabase.from('wallet_transactions').select('*').eq('user_id',user.id).order('transaction_date',{ascending:false}).order('created_at',{ascending:false}),
      supabase.from('wallet_budgets').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),
      supabase.from('wallet_savings_goals').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),
      supabase.from('trips').select('id,destination,start_date,end_date').eq('user_id',user.id).order('created_at',{ascending:false})
    ]);
    const failed=results.find(x=>x.error);
    if(failed)setError(failed.error.message);
    else {setTransactions(results[0].data||[]);setBudgets(results[1].data||[]);setGoals(results[2].data||[]);setTrips(results[3].data||[]);}
    setLoading(false);
  }
  useEffect(()=>{loadWallet();},[user.id]);
  const totals=transactions.reduce((a,t)=>{const key=t.currency; a[key]??={income:0,expense:0};a[key][t.transaction_type]+=Number(t.amount);return a;},{});
  async function addTransaction(e){
    e.preventDefault();setSaving(true);setError('');setNotice('');
    const {data,error:err}=await supabase.from('wallet_transactions').insert({...entry,user_id:user.id,trip_id:entry.trip_id||null,amount:Number(entry.amount),description:entry.description.trim()}).select().single();
    if(err)setError(err.message);else{setTransactions(v=>[data,...v]);setEntry({...entry,amount:'',description:''});setNotice('Record saved to your wallet.');}
    setSaving(false);
  }
  async function addBudget(e){
    e.preventDefault();setSaving(true);setError('');setNotice('');
    const {data,error:err}=await supabase.from('wallet_budgets').insert({...budget,user_id:user.id,trip_id:budget.trip_id||null,amount:Number(budget.amount),end_date:budget.end_date||null}).select().single();
    if(err)setError(err.message);else{setBudgets(v=>[data,...v]);setBudget({...budget,amount:'',name:'Trip spending'});setNotice('Budget saved.');}
    setSaving(false);
  }
  async function addGoal(e){
    e.preventDefault();setSaving(true);setError('');setNotice('');
    const {data,error:err}=await supabase.from('wallet_savings_goals').insert({...goal,user_id:user.id,target_amount:Number(goal.target_amount),saved_amount:Number(goal.saved_amount||0),target_date:goal.target_date||null}).select().single();
    if(err)setError(err.message);else{setGoals(v=>[data,...v]);setGoal({...goal,name:'Next adventure',target_amount:'',saved_amount:'0'});setNotice('Savings goal saved.');}
    setSaving(false);
  }
  async function removeRecord(table,id,setter){
    const {error:err}=await supabase.from(table).delete().eq('id',id).eq('user_id',user.id);
    if(err)setError(err.message);else setter(v=>v.filter(x=>x.id!==id));
  }
  const money=(n,c)=>`${c} ${Number(n).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const linkedTrip=id=>trips.find(t=>t.id===id)?.destination;
  return <>
    <PageHead eyebrow="Your personal money tracker" title="Travel wallet." description="Keep trip spending, budgets and savings goals organised in one private place."/>
    <div className="wallet-intro"><div><span><LockKeyhole size={15}/> Private to your account</span><b>Track it clearly. Travel with a plan.</b><p>Only records you add are shown here. No bank connection or money transfers.</p></div><div className="wallet-intro-icon"><Wallet size={34}/></div></div>
    {error&&<p className="form-error wallet-alert" role="alert">{error}</p>}{notice&&<p className="form-success wallet-alert" role="status">{notice}</p>}
    <div className="wallet-summary-grid">
      {Object.entries(totals).length?Object.entries(totals).map(([code,v])=><article className="wallet-summary-card" key={code}><span>{code} · TRACKED RECORDS</span><b>{money(v.income-v.expense,code)}</b><small>Income {money(v.income,code)} · Expenses {money(v.expense,code)}</small></article>):<article className="wallet-summary-card wallet-summary-empty"><span>Your tracked activity</span><b>No records yet</b><small>Add an expense or income record to start.</small></article>}
    </div>
    <div className="wallet-tabs">{[['activity','Activity'],['budgets','Budgets'],['goals','Savings goals']].map(([id,label])=><button type="button" className={tab===id?'active':''} onClick={()=>setTab(id)} key={id}>{label}</button>)}</div>
    {loading?<section className="panel empty-state">Loading your wallet…</section>:tab==='activity'?<div className="wallet-layout">
      <form className="panel wallet-form" onSubmit={addTransaction}><div className="eyebrow">New record</div><h2>Add a transaction</h2><div className="wallet-type-toggle"><button type="button" className={entry.transaction_type==='expense'?'active':''} onClick={()=>setEntry({...entry,transaction_type:'expense'})}>Expense</button><button type="button" className={entry.transaction_type==='income'?'active':''} onClick={()=>setEntry({...entry,transaction_type:'income'})}>Income</button></div>
        <label>Amount<input type="number" min="0.01" step="0.01" required value={entry.amount} onChange={e=>setEntry({...entry,amount:e.target.value})} placeholder="0.00"/></label>
        <div className="form-row"><label>Currency<select value={entry.currency} onChange={e=>setEntry({...entry,currency:e.target.value})}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label><label>Category<select value={entry.category} onChange={e=>setEntry({...entry,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
        <label>Date<input type="date" required value={entry.transaction_date} onChange={e=>setEntry({...entry,transaction_date:e.target.value})}/></label>
        <label>Related trip <select value={entry.trip_id} onChange={e=>setEntry({...entry,trip_id:e.target.value})}><option value="">Personal / not linked</option>{trips.map(t=><option key={t.id} value={t.id}>{t.destination}</option>)}</select></label>
        <label>Note <input maxLength="240" value={entry.description} onChange={e=>setEntry({...entry,description:e.target.value})} placeholder="What was this for?"/></label>
        <button className="btn btn-gold" type="submit" disabled={saving}><Plus size={16}/>{saving?'Saving…':'Save record'}</button>
      </form>
      <section className="panel wallet-records"><div className="panel-head"><div><div className="eyebrow">Your account</div><h2>Recent activity</h2></div><Banknote size={21}/></div>
        {transactions.length?transactions.map(t=><article className="wallet-record" key={t.id}><div className={'wallet-record-icon '+t.transaction_type}><TrendingUp size={17}/></div><div className="wallet-record-copy"><b>{t.description||t.category}</b><small>{t.category} · {t.transaction_date}{t.trip_id&&linkedTrip(t.trip_id)?' · '+linkedTrip(t.trip_id):''}</small></div><strong className={t.transaction_type}>{t.transaction_type==='income'?'+':'−'}{money(t.amount,t.currency)}</strong><button className="icon-button" type="button" aria-label="Delete record" onClick={()=>removeRecord('wallet_transactions',t.id,setTransactions)}><Trash2 size={15}/></button></article>):<div className="empty-state compact"><Banknote size={24}/><b>No transactions recorded</b><p>Your expenses and income records will appear here.</p></div>}
      </section></div>:tab==='budgets'?<div className="wallet-layout">
      <form className="panel wallet-form" onSubmit={addBudget}><div className="eyebrow">Plan your spending</div><h2>Create a budget</h2><label>Budget name<input required maxLength="100" value={budget.name} onChange={e=>setBudget({...budget,name:e.target.value})}/></label><label>Budget amount<input type="number" min="0.01" step="0.01" required value={budget.amount} onChange={e=>setBudget({...budget,amount:e.target.value})} placeholder="0.00"/></label><div className="form-row"><label>Currency<select value={budget.currency} onChange={e=>setBudget({...budget,currency:e.target.value})}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label><label>Linked trip<select value={budget.trip_id} onChange={e=>setBudget({...budget,trip_id:e.target.value})}><option value="">General budget</option>{trips.map(t=><option key={t.id} value={t.id}>{t.destination}</option>)}</select></label></div><div className="form-row"><label>Starts<input type="date" required value={budget.start_date} onChange={e=>setBudget({...budget,start_date:e.target.value})}/></label><label>Ends<input type="date" min={budget.start_date} value={budget.end_date} onChange={e=>setBudget({...budget,end_date:e.target.value})}/></label></div><button className="btn btn-gold" type="submit" disabled={saving}><Plus size={16}/>{saving?'Saving…':'Save budget'}</button></form>
      <section className="panel wallet-records"><div className="panel-head"><div><div className="eyebrow">Your plan</div><h2>Active budgets</h2></div><CalendarDays size={21}/></div>{budgets.length?budgets.map(b=>{const spent=transactions.filter(t=>t.transaction_type==='expense'&&t.currency===b.currency&&t.transaction_date>=b.start_date&&(!b.end_date||t.transaction_date<=b.end_date)&&(!b.trip_id||t.trip_id===b.trip_id)).reduce((s,t)=>s+Number(t.amount),0);const pct=Math.min(100,spent/Number(b.amount)*100);return <article className="wallet-budget" key={b.id}><div className="wallet-budget-head"><div><b>{b.name}</b><small>{b.trip_id&&linkedTrip(b.trip_id)?linkedTrip(b.trip_id)+' · ':''}{b.start_date}{b.end_date?' – '+b.end_date:''}</small></div><strong>{money(b.amount,b.currency)}</strong></div><div className="wallet-progress"><i style={{width:pct+'%'}}/></div><div className="wallet-budget-foot"><span>{money(spent,b.currency)} spent</span><b>{money(Math.max(0,Number(b.amount)-spent),b.currency)} left</b></div><button className="text-button" type="button" onClick={()=>removeRecord('wallet_budgets',b.id,setBudgets)}>Delete budget</button></article>}):<div className="empty-state compact"><CalendarDays size={24}/><b>No budgets created</b><p>Create a budget and link it to a saved trip.</p></div>}</section></div>:<div className="wallet-layout">
      <form className="panel wallet-form" onSubmit={addGoal}><div className="eyebrow">Save towards a journey</div><h2>Create a savings goal</h2><label>Goal name<input required maxLength="100" value={goal.name} onChange={e=>setGoal({...goal,name:e.target.value})}/></label><label>Target amount<input type="number" min="0.01" step="0.01" required value={goal.target_amount} onChange={e=>setGoal({...goal,target_amount:e.target.value})} placeholder="0.00"/></label><label>Already saved<input type="number" min="0" step="0.01" value={goal.saved_amount} onChange={e=>setGoal({...goal,saved_amount:e.target.value})}/></label><div className="form-row"><label>Currency<select value={goal.currency} onChange={e=>setGoal({...goal,currency:e.target.value})}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label><label>Target date<input type="date" value={goal.target_date} onChange={e=>setGoal({...goal,target_date:e.target.value})}/></label></div><button className="btn btn-gold" type="submit" disabled={saving}><Plus size={16}/>{saving?'Saving…':'Save goal'}</button></form>
      <section className="panel wallet-records"><div className="panel-head"><div><div className="eyebrow">Your targets</div><h2>Savings goals</h2></div><TrendingUp size={21}/></div>{goals.length?goals.map(g=>{const pct=Math.min(100,Number(g.saved_amount)/Number(g.target_amount)*100);return <article className="wallet-budget" key={g.id}><div className="wallet-budget-head"><div><b>{g.name}</b><small>{g.target_date?'Target · '+g.target_date:'No target date'}</small></div><strong>{money(g.target_amount,g.currency)}</strong></div><div className="wallet-progress"><i style={{width:pct+'%'}}/></div><div className="wallet-budget-foot"><span>{money(g.saved_amount,g.currency)} saved</span><b>{Math.round(pct)}% complete</b></div><button className="text-button" type="button" onClick={()=>removeRecord('wallet_savings_goals',g.id,setGoals)}>Delete goal</button></article>}):<div className="empty-state compact"><TrendingUp size={24}/><b>No savings goals yet</b><p>Set a target for your next journey.</p></div>}</section></div>}
    <p className="wallet-legal-note"><LockKeyhole size={14}/> AVENZA only records the figures you enter. It does not connect to a bank, store card numbers, hold funds or send payments. Amounts in different currencies are kept separate and are not added into a misleading combined total.</p>
  </>;
}

function TravelAssistant({ user }) {
  const [messages,setMessages]=useState([{role:'assistant',content:`Hello ${user.user_metadata?.display_name?.split(' ')[0] || 'there'} — I’m your AVENZA travel assistant. Tell me where you’re thinking of going, or what you’d like help planning.`}]);
  const [draft,setDraft]=useState('');
  const [sending,setSending]=useState(false);
  const [error,setError]=useState('');
  const [used,setUsed]=useState(false);
  const suggestions=['Plan a 3-day trip to Mombasa','Help me build a realistic travel budget','What should I pack for a week away?','Create a relaxed weekend itinerary'];
  async function sendMessage(value) {
    const text=value.trim();
    if(!text || sending)return;
    const next=[...messages,{role:'user',content:text}];
    setMessages(next);setDraft('');setError('');setSending(true);
    const {data,error:invokeError}=await supabase.functions.invoke('avenza-travel-assistant',{body:{messages:next.slice(-16)}});
    if(invokeError || data?.error) {
      setError(data?.error || invokeError?.message || 'The assistant could not reply. Please try again.');
    } else if(data?.answer) {
      setMessages(current=>[...current,{role:'assistant',content:data.answer}]);
      setUsed(true);
    } else setError('The assistant returned an empty response. Please try again.');
    setSending(false);
  }
  function resetChat(){setMessages([{role:'assistant',content:'New conversation started. Where would you like to go, or what can I help you plan?'}]);setError('');setUsed(false);}
  return <>
    <PageHead eyebrow="Your personal travel companion" title="Ask AVENZA." description="Plan journeys, explore ideas and get practical travel guidance in one conversation." action={<button className="btn btn-outline" onClick={resetChat}><RotateCcw size={15}/> New chat</button>}/>
    <div className="ai-assistant-layout">
      <section className="ai-chat-panel">
        <div className="ai-chat-top"><div className="ai-online-mark"><Bot size={20}/></div><div><b>AVENZA AI</b><small>Travel planning assistant</small></div><span className="ai-secure-pill"><span/> Private session</span></div>
        <div className="ai-chat-messages">
          {messages.map((item,index)=><div className={'ai-message '+(item.role==='user'?'from-user':'from-ai')} key={index}><div className="ai-message-avatar">{item.role==='user'?'YOU':<Sparkles size={15}/>}</div><div className="ai-message-content"><div className="ai-message-name">{item.role==='user'?'YOU':'AVENZA AI'}</div><p>{item.content}</p></div></div>)}
          {sending&&<div className="ai-message from-ai"><div className="ai-message-avatar"><Sparkles size={15}/></div><div className="ai-message-content"><div className="ai-message-name">AVENZA AI</div><p className="ai-typing">Thinking through your travel question…</p></div></div>}
        </div>
        {error&&<div className="ai-error" role="alert">{error}</div>}
        <form className="ai-compose" onSubmit={e=>{e.preventDefault();sendMessage(draft);}}>
          <input aria-label="Message AVENZA AI" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask about a destination, itinerary, budget…" maxLength={2000} disabled={sending}/>
          <button className="btn btn-gold" type="submit" disabled={sending||!draft.trim()}><Send size={16}/> Send</button>
        </form>
        <div className="ai-disclaimer">Travel details can change. Verify visas, prices, bookings and safety advice with official providers before making decisions.</div>
      </section>
      <aside className="ai-side-panel">
        <section className="panel ai-suggestions"><div className="eyebrow">Get started</div><h3>What are we planning?</h3><p>Choose a prompt to start a conversation.</p>{suggestions.map(s=><button key={s} onClick={()=>sendMessage(s)} disabled={sending}>{s}<ArrowUpRight size={14}/></button>)}</section>
        <section className="ai-guidance-card"><ShieldCheck size={19}/><div><b>Thoughtful travel guidance</b><p>AVENZA helps you plan and research. It does not make bookings or replace official travel advice.</p></div></section>
      </aside>
    </div>
  </>;
}

function Dashboard({ user }) {
  const picks = useDailyPicks();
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
    <PageHead eyebrow="Your travel overview" title={`Welcome, ${user.user_metadata?.display_name?.split(' ')[0] || 'traveller'}.`} description="Your trips, ideas and travel plans — together in one place." action={<Link className="btn btn-gold" to="/app/planner"><Plus size={17}/> Plan a trip</Link>}/>
    <section className="dashboard-hero"><div className="dashboard-hero-copy"><span className="overline"><Globe2 size={15}/> Your world, better organised</span><h2>Make room for<br/><em>the journey.</em></h2><p>Start with a destination. Build a plan that works for you.</p><Link className="btn btn-light" to="/app/explore">Explore destinations <ArrowRight size={16}/></Link></div><div className="hero-decoration"><div className="hero-globe"><Globe2 size={78}/></div><span>Discover</span><span>Plan</span><span>Experience</span></div></section>
    <div className="section-title"><div><div className="eyebrow">Your travel</div><h2>Upcoming trips</h2></div><Link className="text-link" to="/app/planner">Open trip planner <ArrowUpRight size={15}/></Link></div>
    {loading ? <div className="panel empty-state">Loading your trips…</div> : error ? <div className="panel inline-error"><b>Trips could not be loaded.</b><p>{error}</p><small>Check that the AVENZA trips database setup has been completed.</small></div> : trips.length ? <div className="trip-list">{trips.map(trip => <article className="trip-card" key={trip.id}><div className="trip-card-icon"><Plane size={21}/></div><div className="trip-card-main"><b>{trip.destination}</b><span>{trip.start_date || 'Dates not set'}{trip.end_date ? ` — ${trip.end_date}` : ''}</span></div><span className="trip-status">{trip.status || 'Planning'}</span></article>)}</div> : <div className="panel empty-state"><div className="empty-icon"><CalendarDays size={23}/></div><h3>Your first trip starts here</h3><p>Save a destination and dates to start building your travel plans.</p><Link className="btn btn-outline" to="/app/planner"><Plus size={16}/> Create your first trip</Link></div>}
    <div className="section-title"><div><div className="eyebrow">Discover</div><h2>Ideas for your next journey</h2></div><Link className="text-link" to="/app/explore">Explore all <ArrowRight size={15}/></Link></div>
    <div className="destination-grid">{picks.cities.map(place => <DestinationCard key={place.name} place={place}/>)}</div>
    <PhotoCredits places={picks.cities}/>
    <div className="section-title"><div><div className="eyebrow">Worth the detour</div><h2>Three places to experience</h2></div><Link className="text-link" to="/app/explore">Discover more <ArrowRight size={15}/></Link></div>
    <div className="featured-place-grid">{picks.places.map(place=><article className={'featured-place-card '+place.style} key={place.name}>{photoOf(place)&&<img className="featured-place-photo" src={photoOf(place)} alt={place.name} loading="lazy" onError={event=>event.currentTarget.remove()}/>}<span>{place.kind}</span><div><h3>{place.name}</h3><p>{place.city}</p><small>{place.description}</small></div></article>)}</div>
    <PhotoCredits places={picks.places}/>
    <div className="dashboard-shortcuts"><Link to="/app/scam-shield"><ShieldCheck size={19}/><span><b>Travel safety</b><small>Learn how to check offers and bookings.</small></span><ArrowUpRight size={16}/></Link><Link to="/app/guides"><Users size={19}/><span><b>Local guides</b><small>Find experiences with verified guides.</small></span><ArrowUpRight size={16}/></Link><Link to="/app/currency"><Banknote size={19}/><span><b>Currency</b><small>Convert money at reference rates.</small></span><ArrowUpRight size={16}/></Link><Link to="/app/emergency"><Siren size={19}/><span><b>Emergency centre</b><small>Contacts and advisories, coming soon.</small></span><ArrowUpRight size={16}/></Link><Link to="/app/settings"><Settings size={19}/><span><b>Account settings</b><small>Review your profile and sign-in details.</small></span><ArrowUpRight size={16}/></Link></div>
  </>;
}

function DestinationCard({ place, onOpen }) {
  const content = <><img src={photoOf(place)} alt="" loading="lazy" onError={event => event.currentTarget.remove()}/><span className="destination-country">{place.country}</span><div><h3>{place.name}</h3><p>{place.description}</p></div><span className="destination-arrow"><ArrowUpRight size={17}/></span></>;
  const className = `destination-card ${place.style}`;
  if (onOpen) return <button type="button" className={className} onClick={() => onOpen(place)}>{content}</button>;
  return <Link to="/app/explore" state={{ open: place.name }} className={className}>{content}</Link>;
}

const categories = [['all','All places'],['city','Cities'],['beach','Beaches'],['mountain','Mountains'],['park','Parks']];

// Photos for searched places: the Wikipedia picture when the article matches the name and location, then Commons photos taken nearby.
const photoCache = new Map();
const wikiJson = (host, params) => fetch(`https://${host}/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', origin: '*', ...params })).then(response => { if (!response.ok) throw new Error('Photos unavailable'); return response.json(); });
const kmBetween = (lat1, lon1, lat2, lon2) => 111 * Math.hypot(lat1 - lat2, (lon1 - lon2) * Math.cos(lat1 * Math.PI / 180));

function mainPhoto(name, area, lat, lon) {
  const id = `${name}|${lat}|${lon}`;
  if (!photoCache.has(id)) photoCache.set(id, wikiJson('en.wikipedia.org', { generator: 'search', gsrsearch: `${name} ${area}`, gsrlimit: '8', prop: 'coordinates|pageimages', colimit: 'max', piprop: 'thumbnail|name', pithumbsize: '900', pilimit: 'max' })
    .then(data => {
      const wanted = name.toLowerCase();
      const page = Object.values(data.query?.pages || {}).sort((a, b) => a.index - b.index).find(item => item.thumbnail && item.coordinates && item.title.toLowerCase().includes(wanted) && kmBetween(lat, lon, item.coordinates[0].lat, item.coordinates[0].lon) < 30);
      return page ? { src: page.thumbnail.source, page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(page.pageimage) } : null;
    })
    .catch(() => { photoCache.delete(id); return null; }));
  return photoCache.get(id);
}

const nearbyPhotos = (lat, lon) => wikiJson('commons.wikimedia.org', { generator: 'geosearch', ggscoord: `${lat}|${lon}`, ggsradius: '2000', ggsnamespace: '6', ggslimit: '30', prop: 'imageinfo', iiprop: 'url|mime', iiurlwidth: '600' })
  .then(data => Object.values(data.query?.pages || {}).map(page => page.imageinfo?.[0]).filter(info => info?.mime === 'image/jpeg').slice(0, 8).map(info => ({ src: info.thumburl, page: info.descriptionurl })))
  .catch(() => []);

function placeDetails(place) {
  const p = place.properties || {};
  const name = p.name || p.city || p.town || p.village || 'Unnamed place';
  const area = [p.city, p.state, p.country].filter((v, i, a) => v && a.indexOf(v) === i && v !== name).join(', ');
  const [lon, lat] = place.geometry?.coordinates || [];
  return { name, area, lat, lon, country: p.country || '', type: (p.osm_value || p.type || 'Place').replaceAll('_', ' ') };
}

function GlobalPlaceCard({ place, onOpen }) {
  const details = placeDetails(place);
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    let live = true;
    if (details.lat != null) mainPhoto(details.name, details.area, details.lat, details.lon).then(found => { if (live) setPhoto(found); });
    return () => { live = false; };
  }, [details.name, details.lat, details.lon]);
  return <button type="button" className="global-place-card" onClick={() => onOpen(details)}><div className="global-place-icon">{photo ? <img src={photo.src} alt="" loading="lazy"/> : <MapPin size={20}/>}</div><div className="global-place-copy"><b>{details.name}</b><span>{details.area || 'Worldwide'}</span><small>{details.type}</small></div><ArrowRight size={18}/></button>;
}

function GlobalPlaceSheet({ place, onClose }) {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState(null);
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    let live = true;
    const load = place.lat == null ? Promise.resolve([]) : Promise.all([mainPhoto(place.name, place.area, place.lat, place.lon), nearbyPhotos(place.lat, place.lon)]).then(([main, near]) => main ? [main, ...near.filter(photo => photo.page !== main.page)] : near);
    load.then(found => { if (live) setPhotos(found); });
    return () => { live = false; };
  }, [place]);
  return <div className="booking-modal-backdrop sheet-backdrop" role="presentation" onClick={onClose}>
    <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={event => event.stopPropagation()}>
      <button type="button" className="sheet-close" onClick={onClose} aria-label="Close" autoFocus><X size={18}/></button>
      {photos?.[0] && <img className="place-hero" src={photos[0].src} alt={place.name}/>}
      <div className="sheet-body">
        <h2 id="sheet-title">{place.name}</h2>
        <p className="muted">{place.area}</p>
        {!photos && <p className="muted">Loading photos…</p>}
        {photos && !photos.length && <p className="muted">No photos found for this place yet.</p>}
        {photos?.length > 1 && <div className="place-gallery">{photos.slice(1).map(photo => <img key={photo.page} src={photo.src} alt={'Near ' + place.name} loading="lazy"/>)}</div>}
        <button type="button" className="btn btn-gold" onClick={() => navigate('/app/planner', { state: { destination: [place.name, place.country].filter(Boolean).join(', ') } })}><CalendarDays size={17}/> Plan this trip</button>
        {photos?.length > 0 && <p className="photo-credits">Photos from Wikimedia, some taken nearby. Authors and licences: {photos.map((photo, index) => <a key={photo.page} href={photo.page} target="_blank" rel="noreferrer">{index + 1} </a>)}</p>}
      </div>
    </section>
  </div>;
}

function DestinationSheet({ place, onClose }) {
  const navigate = useNavigate();
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return <div className="booking-modal-backdrop sheet-backdrop" role="presentation" onClick={onClose}>
    <section className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={event => event.stopPropagation()}>
      <div className={`sheet-photo destination-card ${place.style}`}>
        <img src={photoOf(place)} alt="" onError={event => event.currentTarget.remove()}/>
        <span className="destination-country">{place.country}</span>
        <div><h2 id="sheet-title">{place.name}</h2><p>{place.description}</p></div>
      </div>
      <button type="button" className="sheet-close" onClick={onClose} aria-label="Close" autoFocus><X size={18}/></button>
      <div className="sheet-body">
        <h3>Highlights</h3>
        <ul>{place.highlights.map(item => <li key={item}><MapPin size={16}/>{item}</li>)}</ul>
        <button type="button" className="btn btn-gold" onClick={() => navigate('/app/planner', { state: { destination: `${place.name}, ${place.country}` } })}><CalendarDays size={17}/> Plan this trip</button>
        <button type="button" className="btn btn-outline" onClick={() => navigate('/app/flights', { state: { to: place.airport } })}><Plane size={17}/> Find flights to {place.airport}</button>
        <PhotoCredits places={[place]}/>
      </div>
    </section>
  </div>;
}

function PhotoCredits({ places }) {
  const credited = places.filter(place => place.photo || place.file);
  if (!credited.length) return null;
  return <p className="photo-credits">Photos (cropped) from Wikimedia: {credited.map((place, index) => {
    const file = place.photo?.file || place.file;
    return <React.Fragment key={place.name}>{index > 0 && '; '}<a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_'))} target="_blank" rel="noreferrer">{place.name}</a>{place.photo ? <> by {place.photo.author}, <a href={place.photo.url} target="_blank" rel="noreferrer">{place.photo.licence}</a></> : ' (author and licence)'}</React.Fragment>;
  })}.</p>;
}

function Explore() {
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(() => destinations.find(place => place.name === location.state?.open) || null);
  const [globalPlaces,setGlobalPlaces]=useState([]);
  const [searching,setSearching]=useState(false);
  const [searchError,setSearchError]=useState('');
  const close = React.useCallback(() => setSelected(null), []);
  const [found, setFound] = useState(null);
  const closeFound = React.useCallback(() => setFound(null), []);
  const picks = useDailyPicks();
  useEffect(() => { const match = picks.cities.find(place => place.name === location.state?.open); if (match) setSelected(match); }, [picks.cities[0]?.name]);
  useEffect(()=>{
    const query=search.trim();
    if(!query){setGlobalPlaces([]);setSearching(false);setSearchError('');return;}
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      setSearching(true);setSearchError('');
      try{
        const tags={city:'place:city',beach:'natural:beach',mountain:'natural:peak',park:'leisure:park'};
        const params=new URLSearchParams({q:query,limit:'24',lang:'en'});
        if(tags[category])params.set('osm_tag',tags[category]);
        const response=await fetch('https://photon.komoot.io/api/?'+params.toString(),{signal:controller.signal,headers:{Accept:'application/json'}});
        if(!response.ok)throw new Error('Global place search is temporarily unavailable.');
        const data=await response.json();
        setGlobalPlaces(data.features||[]);
      }catch(error){if(error.name!=='AbortError')setSearchError(error.message||'Could not search places right now.');}
      finally{if(!controller.signal.aborted)setSearching(false);}
    },450);
    return()=>{clearTimeout(timer);controller.abort();};
  },[search,category]);
  const filtered = destinations.filter(place => (category==='all'||(category==='city'&&place.style==='city')||(category==='beach'&&place.style==='coast')||(category==='mountain'&&place.style==='mountain')||(category==='park'&&place.highlights.some(x=>/park/i.test(x)))) && `${place.name} ${place.country} ${place.description} ${place.highlights.join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageHead eyebrow="Discover the world" title="Find your next somewhere." description="Search cities, beaches, mountains and parks around the world."/>
    <div className="searchbar global-searchbar"><Compass size={18}/><input value={search} onChange={event=>setSearch(event.target.value)} aria-label="Search cities, beaches, mountains and parks worldwide" placeholder="Search any city, beach, mountain or park…"/>{search&&<button type="button" className="search-clear" onClick={()=>setSearch('')} aria-label="Clear search"><X size={17}/></button>}</div>
    <div className="chips" role="group" aria-label="Place type">{categories.map(([id,label])=><button type="button" key={id} className={category===id?'active':''} aria-pressed={category===id} onClick={()=>setCategory(id)}>{label}</button>)}</div>
    {search.trim()?<section className="global-search-results"><div className="section-title"><div><div className="eyebrow">Open global map data</div><h2>{searching?'Searching worldwide…':globalPlaces.length+' places found'}</h2></div></div>{searching&&<div className="panel empty-state">Looking across worldwide place data…</div>}{searchError&&<div className="panel inline-error">{searchError}</div>}{!searching&&!searchError&&globalPlaces.length>0&&<div className="global-place-grid">{globalPlaces.map((place,index)=><GlobalPlaceCard key={place.properties?.osm_id||index} place={place} onOpen={setFound}/>)}</div>}{!searching&&!searchError&&!globalPlaces.length&&<div className="panel empty-state">No matching places found. Try another spelling or choose a different category.</div>}</section>:<><div className="section-title"><div><div className="eyebrow">A few ideas to get started</div><h2>Explore popular destinations</h2></div></div><div className="destination-grid explore-grid">{picks.cities.map(place=><DestinationCard key={place.name} place={place} onOpen={setSelected}/>)}</div><PhotoCredits places={picks.cities}/><div className="section-title"><div><div className="eyebrow">Worth the detour</div><h2>Three places to experience</h2></div></div><div className="featured-place-grid">{picks.places.map(place=><article className={'featured-place-card '+place.style} key={place.name}><img className="featured-place-photo" src={photoOf(place)} alt={place.name} loading="lazy" onError={event=>event.currentTarget.remove()}/><span>{place.kind}</span><div><h3>{place.name}</h3><p>{place.city}</p><small>{place.description}</small></div></article>)}</div><PhotoCredits places={picks.places}/></>}
    <p className="data-note">Worldwide search uses OpenStreetMap place data through Photon. Coverage and names vary by region; always check local access, conditions and opening information before travelling.</p>
    {selected&&<DestinationSheet place={selected} onClose={close}/>}
    {found&&<GlobalPlaceSheet place={found} onClose={closeFound}/>}
  </>;
}

function TripScamBriefing({ destination }) {
  const place = destination || 'your destination';
  const key = place.toLowerCase();
  const isKenya = /kenya|nairobi|mombasa|diani|watamu|malindi|nakuru|kisumu|kerugoya|amboseli|masai mara/i.test(key);
  const isCoastal = /mombasa|diani|watamu|malindi|zanzibar|phuket|bali|beach|coast/i.test(key);
  const isBigCity = /nairobi|london|paris|rome|barcelona|bangkok|new york|dubai|istanbul/i.test(key);
  const alerts = [
    { title: 'Fake accommodation listings', level: 'High caution', detail: 'Look out for copied photos, unusually cheap rooms and requests to pay outside the booking platform. Confirm the property and keep messages and payments on the platform.' },
    { title: 'Unofficial tour and guide offers', level: 'Check first', detail: 'Someone may claim to represent a tour company, attraction or hotel. Check the operator independently, confirm exactly what is included and agree the full price before committing.' },
    { title: isCoastal ? 'Beach and activity price disputes' : 'Transport price confusion', level: 'Check first', detail: isCoastal ? 'Agree the total price, duration and any equipment or extra fees before starting a boat trip, activity or beach service.' : 'Confirm the fare and destination before setting off. Use a reputable, traceable transport provider and be cautious of unsolicited rides.' },
    ...(isKenya ? [{ title: 'Mobile-money payment impersonation', level: 'High caution', detail: 'Be wary of payment screenshots, calls claiming a payment failed, or requests to reverse a transfer. Verify transactions in your own account or official app; never share a PIN or one-time code.' }] : []),
    ...(isBigCity ? [{ title: 'Street distractions and ticket resellers', level: 'Check first', detail: 'Be cautious if strangers pressure you into a game, donation, petition or attraction ticket sale. Buy attraction tickets from the venue or its official seller.' }] : [])
  ];
  return <section className="trip-scam-briefing">
    <div className="trip-scam-heading"><div className="trip-scam-icon"><ShieldCheck size={19}/></div><div><span className="eyebrow">Destination safety briefing</span><h3>Scams to watch for in {place}</h3><p>Practical warning signs to check before you go.</p></div></div>
    <div className="trip-scam-list">{alerts.map((alert,index)=><article className="trip-scam-item" key={alert.title}><div className="trip-scam-number">{String(index+1).padStart(2,'0')}</div><div><div className="trip-scam-item-title"><b>{alert.title}</b><span>{alert.level}</span></div><p>{alert.detail}</p></div></article>)}</div>
    <p className="trip-scam-note">These are general scam patterns to be aware of, not live reports or a guarantee that an incident is happening at this destination. Verify current local advice before travelling.</p>
  </section>;
}

function Planner({ user }) {
  const location = useLocation();
  const [destination, setDestination] = useState(location.state?.destination || '');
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

  return <><PageHead eyebrow="Your personal itinerary" title="Trip planner" description="Save real trip details to your AVENZA account. You can update or remove them any time."/><div className="planner-layout"><form className="panel planner-form" onSubmit={saveTrip}><h2>Create a trip</h2><label>Destination<input required maxLength={120} value={destination} onChange={event => setDestination(event.target.value)} placeholder="e.g. Mombasa, Kenya"/></label><div className="form-row"><label>Departure date<input type="date" value={startDate} onChange={event => setStartDate(event.target.value)}/></label><label>Return date<input type="date" value={endDate} min={startDate || undefined} onChange={event => setEndDate(event.target.value)}/></label></div><div className="form-row"><label>Budget estimate<input type="number" min="0" step="0.01" value={budget} onChange={event => setBudget(event.target.value)} placeholder="Optional"/></label><label>Currency<select value={currency} onChange={event => setCurrency(event.target.value)}>{['USD','KES','EUR','GBP','TZS','UGX','RWF','ZAR','JPY'].map(code => <option key={code}>{code}</option>)}</select></label></div><label>Notes<textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={2000} placeholder="What would you like to do? Any details to remember?"/></label>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<button className="btn btn-gold" type="submit" disabled={saving}>{saving ? 'Saving trip…' : <><Plus size={16}/> Save trip</>}</button></form><section className="panel saved-trips"><div className="panel-head"><div><div className="eyebrow">Your account</div><h2>Saved trips</h2></div><CalendarDays size={20}/></div>{loading ? <p className="muted">Loading saved trips…</p> : error && !trips.length ? <p className="form-error">Database setup may be required: {error}</p> : trips.length ? trips.map(trip => <article className="saved-trip saved-trip-with-safety" key={trip.id}><div className="saved-trip-details"><b>{trip.destination}</b><small>{trip.start_date || 'Dates flexible'}{trip.end_date ? ` – ${trip.end_date}` : ''}</small>{trip.budget !== null && <small>Budget: {trip.currency} {Number(trip.budget).toLocaleString()}</small>}{trip.notes && <p>{trip.notes}</p>}</div><button className="icon-button delete-trip" type="button" aria-label={`Delete trip to ${trip.destination}`} onClick={() => deleteTrip(trip.id)}><Trash2 size={16}/></button><TripScamBriefing destination={trip.destination}/></article>) : <div className="empty-state compact"><CalendarDays size={22}/><b>No trips saved yet</b><p>Your saved trips will appear here.</p></div>}</section></div></>;
}

function applyTheme(theme) {
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

function SettingsPage({ user, signOut }) {
  const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Traveller';
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'auto');
  function chooseTheme(next) {
    setTheme(next);
    applyTheme(next);
    try { localStorage.setItem('avenza-theme', next); } catch { /* storage unavailable: choice lasts for this visit */ }
  }
  const row = (Icon, colour, label, value) => <div className="settings-row"><span className={'settings-icon ' + colour}><Icon size={17}/></span><span>{label}</span><b>{value}</b></div>;
  const link = (to, Icon, colour, label) => <Link className="settings-row" to={to}><span className={'settings-icon ' + colour}><Icon size={17}/></span><span>{label}</span><ArrowRight size={16}/></Link>;
  return <div className="settings">
    <h1>Settings</h1>
    <div className="settings-profile"><div className="avatar large">{name.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase()}</div><h2>{name}</h2><p>{user.email}</p></div>
    <h3 className="settings-label">Appearance</h3>
    <div className="settings-group"><div className="appearance" role="group" aria-label="Appearance">{[['auto','Automatic'],['light','Light'],['dark','Dark']].map(([id,label]) => <button type="button" key={id} className={theme===id?'active':''} aria-pressed={theme===id} onClick={() => chooseTheme(id)}>{label}</button>)}</div></div>
    <h3 className="settings-label">Account</h3>
    <div className="settings-group">
      {row(Users, 'blue', 'Account type', user.user_metadata?.role === 'guide' ? 'Local guide' : 'Traveller')}
      {row(Globe2, 'green', 'Country', user.user_metadata?.country || 'Not provided')}
      {row(CheckCircle2, 'orange', 'Email', user.email_confirmed_at ? 'Confirmed' : 'Pending')}
      {row(Clock3, '', 'Member since', user.created_at ? new Date(user.created_at).toLocaleDateString(undefined,{month:'short',year:'numeric'}) : '—')}
    </div>
    <h3 className="settings-label">More</h3>
    <div className="settings-group">
      {link('/app/guides', Users, 'purple', 'Local guides')}
      {link('/app/currency', Banknote, 'green', 'Currency')}
      {link('/app/emergency', Siren, 'red', 'Emergency centre')}
    </div>
    <p className="settings-note">AVENZA staff will never ask for your password or verification code.</p>
    <div className="settings-group"><button type="button" className="settings-row settings-signout" onClick={signOut}>Sign out</button></div>
  </div>;
}

function CurrencyExchange() {
  const [rateData,setRateData]=useState(null),[loading,setLoading]=useState(true),[refreshing,setRefreshing]=useState(false),[error,setError]=useState('');
  const [amount,setAmount]=useState('1000'),[from,setFrom]=useState('KES'),[to,setTo]=useState('USD'),[search,setSearch]=useState('');
  async function loadRates(manual=false) {
    if(manual)setRefreshing(true);else setLoading(true);
    setError('');
    try {
      const response=await fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store'});
      if(!response.ok)throw new Error('The rates service is temporarily unavailable.');
      const data=await response.json();
      if(data.result!=='success'||!data.rates?.KES||!data.rates?.USD)throw new Error('The rates service returned incomplete data.');
      setRateData(data);
    } catch(e) {setError(e.message||'Could not load exchange rates. Check your connection and try again.');}
    finally {setLoading(false);setRefreshing(false);}
  }
  useEffect(()=>{loadRates();const timer=setInterval(()=>loadRates(true),30*60*1000);return()=>clearInterval(timer);},[]);
  function currencyName(code){try{return new Intl.DisplayNames(['en'],{type:'currency'}).of(code)||code;}catch{return code;}}
  const rates=rateData?.rates||{},codes=Object.keys(rates).sort();
  const filteredCodes=codes.filter(code=>code.toLowerCase().includes(search.toLowerCase())||currencyName(code).toLowerCase().includes(search.toLowerCase()));
  const rate=rates[from]&&rates[to]?rates[to]/rates[from]:null;
  const numericAmount=Number(amount),converted=rate!==null&&Number.isFinite(numericAmount)?numericAmount*rate:null;
  const updated=rateData?.time_last_update_utc?new Date(rateData.time_last_update_utc):null;
  const formatter=(value,code)=>new Intl.NumberFormat('en',{style:'currency',currency:code,maximumFractionDigits:2}).format(value);
  const common=['USD','EUR','GBP','TZS','UGX','ZAR'].filter(code=>rates[code]&&rates[from]&&code!==from);
  function swap(){setFrom(to);setTo(from);}
  return <>
    <PageHead eyebrow="Travel money tools" title="Currency exchange" description="Convert between world currencies using the latest published reference rates. Rates are indicative and may differ from the rate offered by your bank or exchange provider." action={<button className="btn btn-outline" onClick={()=>loadRates(true)} disabled={loading||refreshing}><RefreshCw size={15} className={refreshing?'spin':''}/>{refreshing?'Refreshing…':'Refresh rates'}</button>}/>
    <div className="currency-live-status"><span className={rateData?'live-dot':'status-dot'}/><b>{loading?'Loading current rates':rateData?'Rates connected':'Rates unavailable'}</b><span>{updated&&!Number.isNaN(updated.getTime())?'Updated '+updated.toLocaleString():'Daily reference-rate feed'}</span></div>
    {error&&<div className="form-error currency-error" role="alert">{error} <button className="text-button" onClick={()=>loadRates(true)}>Try again</button></div>}
    <div className="currency-workspace">
      <section className="currency-converter">
        <div className="currency-converter-top"><div><span className="eyebrow">Quick converter</span><h2>Know what your money is worth.</h2></div><div className="currency-round-icon"><Globe2 size={23}/></div></div>
        <label className="currency-field-label" htmlFor="currency-amount">Amount to convert</label>
        <input id="currency-amount" className="currency-amount-input" type="number" min="0" step="any" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Enter amount"/>
        <div className="currency-pair-row">
          <label>From<select value={from} onChange={e=>setFrom(e.target.value)} disabled={!codes.length}>{codes.map(code=><option key={code} value={code}>{code} · {currencyName(code)}</option>)}</select></label>
          <button className="currency-swap" onClick={swap} aria-label="Swap currencies" disabled={!rateData}><ArrowLeftRight size={18}/></button>
          <label>To<select value={to} onChange={e=>setTo(e.target.value)} disabled={!codes.length}>{codes.map(code=><option key={code} value={code}>{code} · {currencyName(code)}</option>)}</select></label>
        </div>
        <div className="currency-answer"><span>You receive (estimate)</span><strong>{loading&&!rateData?'Loading…':converted===null||!Number.isFinite(converted)?'—':formatter(converted,to)}</strong><p>{rate===null?'Waiting for a valid exchange rate':'1 '+from+' = '+rate.toLocaleString(undefined,{maximumSignificantDigits:8})+' '+to}</p></div>
        <div className="currency-provider-note">Indicative reference rates only. Your bank, card provider or licensed exchange bureau may apply a different rate and fees.</div>
      </section>
      <aside className="currency-side-panel">
        <div className="panel currency-rates-panel">
          <div className="currency-side-heading"><div><span className="eyebrow">Travel currency watch</span><h3>Popular from {from}</h3></div><TrendingUp size={20}/></div>
          {loading&&!rateData?<p className="currency-muted">Fetching published rates…</p>:!rateData?<p className="currency-muted">Popular rates will appear when the feed reconnects.</p>:common.map(code=><button className="currency-watch-row" key={code} onClick={()=>{setTo(code);setSearch('');}}><span><b>{code}</b><small>{currencyName(code)}</small></span><strong>{(rates[code]/rates[from]).toLocaleString(undefined,{maximumSignificantDigits:6})}</strong><ArrowLeftRight size={14}/></button>)}
          <div className="currency-rate-foot"><Clock3 size={14}/><span>Rates refresh automatically every 30 minutes while this page is open.</span></div>
        </div>
        <div className="panel currency-search-panel"><label htmlFor="currency-search">Find a currency</label><input id="currency-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search code or currency name…"/><p>{filteredCodes.length} currencies available in the current feed.</p></div>
      </aside>
    </div>
    <p className="currency-attribution">Exchange-rate data provided by <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">ExchangeRate-API Open Access</a>. Rates are updated once per day. This tool does not exchange, send or store money.</p>
  </>;
}


// Official airline websites. Airlines not listed here only get the Google Flights button.
const airlineSites = { 'Kenya Airways': 'kenya-airways.com', 'Jambojet': 'jambojet.com', 'Safarilink': 'flysafarilink.com', 'Airkenya': 'airkenya.com', 'Precision Air': 'precisionairtz.com', 'RwandAir': 'rwandair.com', 'Ethiopian': 'ethiopianairlines.com', 'Qatar Airways': 'qatarairways.com', 'Emirates': 'emirates.com', 'Etihad': 'etihad.com', 'Turkish Airlines': 'turkishairlines.com', 'EgyptAir': 'egyptair.com', 'South African Airways': 'flysaa.com', 'Saudia': 'saudia.com', 'Air Arabia': 'airarabia.com', 'flydubai': 'flydubai.com', 'British Airways': 'britishairways.com', 'Virgin Atlantic': 'virginatlantic.com', 'KLM': 'klm.com', 'Air France': 'airfrance.com', 'Lufthansa': 'lufthansa.com', 'TAP Air Portugal': 'flytap.com', 'Ryanair': 'ryanair.com', 'easyJet': 'easyjet.com', 'United': 'united.com', 'Delta': 'delta.com', 'American': 'aa.com', 'Singapore Airlines': 'singaporeair.com', 'Cathay Pacific': 'cathaypacific.com' };

function FlightResults({ results }) {
  const day = value => new Date(value.replace(' ', 'T')).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const time = value => value.slice(11, 16);
  const length = minutes => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return <section className="flight-results" aria-live="polite">
    {!results.flights.length && <p className="panel">No flights found for those dates.</p>}
    {results.request.returnDate && results.flights.length > 0 && <p className="muted">Outbound flights shown. Prices are for the return trip; you choose the return flight on Google Flights.</p>}
    {results.flights.map((flight, index) => <article className="panel flight-result" key={index}>
      <div className="flight-result-head"><b>{[...new Set(flight.legs.map(leg => leg.airline))].join(' + ')}</b><strong>{flight.price ? 'USD ' + flight.price.toLocaleString() : 'See price'}</strong></div>
      {flight.legs.map(leg => <div className="flight-leg" key={leg.number + leg.departs}><span>{leg.number} · {day(leg.departs)}</span><b>{time(leg.departs)} {leg.from} → {time(leg.arrives)} {leg.to}{leg.arrives.slice(0,10) !== leg.departs.slice(0,10) ? ` (${day(leg.arrives)})` : ''}</b></div>)}
      <small>{length(flight.duration)} · {flight.legs.length === 1 ? 'Direct' : `${flight.legs.length - 1} stop${flight.legs.length > 2 ? 's' : ''}`}</small>
      {[...new Set(flight.legs.map(leg => leg.airline))].filter(airline => airlineSites[airline]).map(airline => <a className="btn btn-gold" key={airline} href={'https://www.' + airlineSites[airline]} target="_blank" rel="noreferrer">Book with {airline} <ArrowUpRight size={15}/></a>)}
      {results.link && <a className="btn btn-outline" href={results.link} target="_blank" rel="noreferrer">Compare on Google Flights <ArrowUpRight size={15}/></a>}
    </article>)}
  </section>;
}

function Flights() {
  const dateOffset = (days) => { const d = new Date(); d.setDate(d.getDate()+days); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
  const [tripType,setTripType]=useState('round');
  const wanted=useLocation().state?.to;
  const [from,setFrom]=useState(wanted==='NBO'?'MBA':'NBO');
  const [to,setTo]=useState(wanted||'MBA');
  const [depart,setDepart]=useState(dateOffset(14));
  const [returnDate,setReturnDate]=useState(dateOffset(21));
  const [travellers,setTravellers]=useState('1');
  const [cabin,setCabin]=useState('economy');
  const [error,setError]=useState('');
  const [searchRequest,setSearchRequest]=useState(null);
  const [results,setResults]=useState(null);
  function formatDay(value) {
    if(!value)return '';
    return new Date(value+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  }
  async function searchFlights(event) {
    event.preventDefault(); setError('');
    const origin=from.trim().toUpperCase(), destination=to.trim().toUpperCase();
    if(!/^[A-Z]{3}$/.test(origin)||!/^[A-Z]{3}$/.test(destination)){setError('Enter a valid three-letter airport code, such as NBO or MBA.');return;}
    if(origin===destination){setError('Choose two different airports.');return;}
    if(!depart||depart<dateOffset(0)){setError('Choose a departure date from today onwards.');return;}
    if(tripType==='round'&&(!returnDate||returnDate<depart)){setError('Return date must be on or after the departure date.');return;}
    const request={origin,destination,depart,returnDate:tripType==='round'?returnDate:null,travellers,cabin,tripType};
    setSearchRequest(request); setResults(null);
    const { data, error: invokeError } = await supabase.functions.invoke('swift-handler' /* the flight function's name in Supabase; code: supabase/functions/avenza-flights */, { body: { from: origin, to: destination, depart, returnDate: request.returnDate || '', travellers: Number(travellers), cabin } });
    const ready = !invokeError && !data?.error;
    setResults({ request, ready, flights: ready ? data.flights || [] : [], link: ready ? data.link : '', message: ready ? '' : data?.error || '' });
  }
  function swap(){setFrom(to);setTo(from);}
  return <>
    <PageHead eyebrow="Plan your journey" title="Find your flight" description="Build your route and travel preferences. AVENZA will display verified airline schedules and booking options when a live flight provider is connected."/>
    <section className="flight-hero"><div className="flight-hero-copy"><span className="eyebrow">Your next journey starts here</span><h2>Take the scenic route.<br/><em>Or the quickest one.</em></h2><p>Plan a route from Kenya or anywhere in the world.</p></div><div className="flight-hero-art"><Plane size={48}/><span>AVENZA flights</span></div></section>
    <form className="panel flight-search-panel" onSubmit={searchFlights}>
      <div className="flight-search-top"><div className="flight-type-switch"><button type="button" className={tripType==='round'?'active':''} onClick={()=>{setTripType('round');setSearchRequest(null);}}>Return</button><button type="button" className={tripType==='oneway'?'active':''} onClick={()=>{setTripType('oneway');setSearchRequest(null);}}>One way</button></div><span className="flight-secure-note"><ShieldCheck size={15}/> Live data from Google Flights</span></div>
      <div className="flight-route-fields">
        <label>From <span>Airport code (IATA)</span><input required maxLength="3" value={from} onChange={e=>{setFrom(e.target.value.toUpperCase());setSearchRequest(null);}} placeholder="NBO"/></label>
        <button type="button" className="flight-swap" onClick={swap} aria-label="Swap airports"><ArrowLeftRight size={18}/></button>
        <label>To <span>Airport code (IATA)</span><input required maxLength="3" value={to} onChange={e=>{setTo(e.target.value.toUpperCase());setSearchRequest(null);}} placeholder="MBA"/></label>
      </div>
      <div className="flight-details-fields">
        <label>Departure<input type="date" min={dateOffset(0)} required value={depart} onChange={e=>{setDepart(e.target.value);setSearchRequest(null);}}/></label>
        {tripType==='round'&&<label>Return<input type="date" min={depart||dateOffset(0)} required value={returnDate} onChange={e=>{setReturnDate(e.target.value);setSearchRequest(null);}}/></label>}
        <label>Travellers<select value={travellers} onChange={e=>{setTravellers(e.target.value);setSearchRequest(null);}}>{['1','2','3','4','5','6','7','8','9'].map(n=><option key={n} value={n}>{n} {n==='1'?'traveller':'travellers'}</option>)}</select></label>
        <label>Cabin class<select value={cabin} onChange={e=>{setCabin(e.target.value);setSearchRequest(null);}}><option value="economy">Economy</option><option value="premium economy">Premium economy</option><option value="business">Business</option><option value="first">First</option></select></label>
      </div>
      {error&&<p className="form-error flight-error" role="alert">{error}</p>}
      <button className="btn btn-gold flight-submit" type="submit"><Plane size={17}/> Search flights <ArrowRight size={16}/></button>
    </form>
    {searchRequest&&results?.request===searchRequest&&results.ready&&<FlightResults results={results}/>}
    {searchRequest&&!(results?.request===searchRequest&&results.ready)&&<section className="panel flight-results-panel" aria-live="polite">
      <div className="flight-results-heading"><div><span className="eyebrow">Your search</span><h2>{searchRequest.origin} <ArrowRight size={18}/> {searchRequest.destination}</h2><p>{formatDay(searchRequest.depart)}{searchRequest.returnDate?' · Return '+formatDay(searchRequest.returnDate):' · One way'} · {searchRequest.travellers} traveller(s) · {searchRequest.cabin}</p></div><span className="flight-provider-status"><span/> {results?.request===searchRequest?'Not connected':'Searching…'}</span></div>
      {results?.request===searchRequest&&<div className="flight-no-results"><span className="flight-no-results-icon"><Plane size={23}/></span><div><h3>{results.message||'Live flight availability isn’t connected yet'}</h3><p>Your search details are ready, but AVENZA cannot verify airline names, flight numbers, departure times, fares or ticket links until a flight-data provider is connected.</p><p className="flight-no-results-note">No sample flights or estimated prices are shown, so you won’t mistake placeholders for bookable tickets.</p></div></div>}
    </section>}
    <div className="flight-help-grid"><article className="panel flight-help-card"><span className="flight-help-icon"><Globe2 size={20}/></span><div><b>Search worldwide</b><p>Use three-letter airport codes, such as NBO, MBA, JRO, LHR or DXB.</p></div></article><article className="panel flight-help-card"><span className="flight-help-icon"><CalendarDays size={20}/></span><div><b>Clear travel dates</b><p>Your selected departure and return days are included in the search summary.</p></div></article><article className="panel flight-help-card"><span className="flight-help-icon"><ShieldCheck size={20}/></span><div><b>Verified booking details</b><p>Airline, schedule, fare and ticket links must come from a connected provider.</p></div></article></div>
    <p className="flight-provider-note">AVENZA does not issue tickets or hold reservations. Tickets are bought through Google Flights and its booking partners.</p>
  </>;
}

function ComingSoon({ title, description, icon: Icon }) {
  return <><PageHead eyebrow="AVENZA platform" title={title} description={description}/><section className="panel coming-soon"><div className="coming-icon"><Icon size={27}/></div><h2>Being built properly</h2><p>This feature is not active yet. We have removed placeholder results and controls so the platform is clear about what is available.</p><Link className="btn btn-outline" to="/app"><ArrowRight size={16}/> Back to overview</Link></section></>;
}

function Landing({ onStart }) {
  return <main className="public-shell"><header className="public-nav"><Link to="/" className="brand"><span className="brand-mark">A</span><span><b>AVENZA</b><small>Travel, intelligently</small></span></Link><button className="btn btn-outline" onClick={onStart}>Sign in <ArrowUpRight size={16}/></button></header><section className="public-hero"><div className="eyebrow">A more thoughtful way to travel</div><h1>Go further.<br/><em>Feel prepared.</em></h1><p>One place to organise your journeys, keep important details together and make more informed travel decisions.</p><button className="btn btn-gold" onClick={onStart}>Create your account <ArrowRight size={17}/></button><div className="public-trust"><span><ShieldCheck size={16}/> Account-secured</span><span><CalendarDays size={16}/> Personal trip planning</span><span><Globe2 size={16}/> Built for global travel</span></div></section><footer className="public-footer">© {new Date().getFullYear()} AVENZA <span>Explore more. Experience everything.</span></footer></main>;
}

export default App;
