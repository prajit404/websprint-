import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './styles.css';

const seed = {
  stats: [
    ['Families assisted', '1,284', '+18.2%', '👥', 'blue'],
    ['Meals distributed', '8,420', '+12.5%', '🍲', 'orange'],
    ['Active relief camps', '12', '2 nearing capacity', '⛺', 'green'],
    ['Critical incidents', '3', 'Needs attention', '⚠', 'red']
  ],
  incidents: [
    { title: 'Flood warning', place: 'Alappuzha, Kerala', severity: 'Critical', time: '12 min ago', type: 'Flood', color: 'red' },
    { title: 'Road blocked', place: 'Munnar Road, Kerala', severity: 'High', time: '28 min ago', type: 'Hazard', color: 'orange' },
    { title: 'Relief camp opened', place: 'St. Mary School', severity: 'Verified', time: '1 hr ago', type: 'Camp', color: 'green' }
  ],
  camps: [
    { name: 'St. Mary Community Camp', location: 'Alappuzha', occupancy: 78, capacity: 250, supplies: 'Good', status: 'Active' },
    { name: 'Kuttanad Relief Centre', location: 'Kuttanad', occupancy: 92, capacity: 180, supplies: 'Low water', status: 'Needs supplies' },
    { name: 'Town Hall Safe Haven', location: 'Kochi', occupancy: 44, capacity: 300, supplies: 'Good', status: 'Active' }
  ]
};

function App() {
  const [active, setActive] = useState('Overview');
  const [role, setRole] = useState('Super Administrator');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [dashboardStats, setDashboardStats] = useState(seed.stats);
  const [requestOpen, setRequestOpen] = useState(false);
  const [request, setRequest] = useState({ familySize: '', urgency: 'High', dietary: 'No preference' });
  const [foodRequests, setFoodRequests] = useState([{ id: '#FR-1042', family: 'Joseph family', people: 5, urgency: 'Critical', status: 'Matching' }]);

  const nav = useMemo(() => [
    { label: 'Overview', icon: '⌂' }, { label: 'Food distribution', icon: '🍲' }, { label: 'Relief camps', icon: '⛺' },
    { label: 'Live disaster map', icon: '◉' }, { label: 'Road hazards', icon: '⚠' }, { label: 'NGO partners', icon: '♧' },
    { label: 'Donations', icon: '₹' }, { label: 'Reports', icon: '▥' }
  ], []);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/dashboard/summary`)
      .then(response => response.ok ? response.json() : Promise.reject(new Error('API unavailable')))
      .then(summary => setDashboardStats([
        ['Families assisted', summary.familiesAssisted.toLocaleString(), 'Live from API', '👥', 'blue'],
        ['Meals distributed', summary.mealsDistributed.toLocaleString(), 'Live from API', '🍲', 'orange'],
        ['Active relief camps', summary.activeReliefCamps, 'Live from API', '⛺', 'green'],
        ['Critical incidents', summary.criticalIncidents, 'Live from API', '⚠', 'red']
      ]))
      .catch(() => undefined);
  }, []);

  function showToast(message) { setToast(message); window.setTimeout(() => setToast(''), 2800); }
  function submitRequest(event) {
    event.preventDefault();
    if (!request.familySize) return;
    setFoodRequests((items) => [{ id: `#FR-${1043 + items.length}`, family: 'New assistance request', people: Number(request.familySize), urgency: request.urgency, status: 'Matching' }, ...items]);
    setRequestOpen(false); setRequest({ familySize: '', urgency: 'High', dietary: 'No preference' }); showToast('Food assistance request submitted');
  }

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark">✦</div><div><strong>ReliefHub</strong><span>Community response network</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.label} className={active === item.label ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(item.label); setMenuOpen(false); }}><span>{item.icon}</span>{item.label}{item.label === 'Road hazards' && <b>3</b>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sos-card"><span className="sos-icon">!</span><div><strong>Emergency help</strong><small>Report an urgent incident</small></div><button onClick={() => showToast('Emergency response team notified')}>→</button></div><div className="user-mini"><div className="avatar">AR</div><div><strong>Alex Roberts</strong><small>Super administrator</small></div><span>•••</span></div></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>☰</button><div><div className="eyebrow">MONDAY, 28 DECEMBER 2026</div><h1>{active}</h1></div><div className="top-actions"><button className="icon-button" onClick={() => showToast('No new notifications')}>♢<i></i></button><select value={role} onChange={e => setRole(e.target.value)}><option>Super Administrator</option><option>NGO Administrator</option><option>Relief Camp Manager</option><option>Beneficiary</option></select><div className="avatar large">AR</div></div></header>
      {active === 'Overview' ? <Dashboard stats={dashboardStats} onRequest={() => setRequestOpen(true)} onToast={showToast} /> : <ModuleView active={active} camps={seed.camps} requests={foodRequests} onRequest={() => setRequestOpen(true)} onToast={showToast} />}
    </main>
    {requestOpen && <div className="modal-backdrop" onMouseDown={() => setRequestOpen(false)}><form className="modal" onSubmit={submitRequest} onMouseDown={e => e.stopPropagation()}><div className="modal-header"><div><div className="eyebrow">ASSISTANCE INTAKE</div><h2>Request food support</h2></div><button type="button" onClick={() => setRequestOpen(false)}>×</button></div><label>Family members<input type="number" min="1" max="30" value={request.familySize} onChange={e => setRequest({ ...request, familySize: e.target.value })} placeholder="How many people need support?" required /></label><label>Urgency<select value={request.urgency} onChange={e => setRequest({ ...request, urgency: e.target.value })}><option>Critical</option><option>High</option><option>Moderate</option></select></label><label>Dietary needs<select value={request.dietary} onChange={e => setRequest({ ...request, dietary: e.target.value })}><option>No preference</option><option>Vegetarian</option><option>Vegan</option><option>Allergy-sensitive</option></select></label><button className="primary full">Submit request</button></form></div>}
    {toast && <div className="toast">✓ {toast}</div>}
  </div>;
}

function Dashboard({ stats, onRequest, onToast }) {
  return <div className="page"><section className="hero"><div><span className="live-pill"><i></i> SYSTEM OPERATIONAL</span><h2>Good morning, Alex</h2><p>Here’s what’s happening across your response network today.</p></div><button className="primary" onClick={onRequest}>＋ New assistance request</button></section><div className="stat-grid">{stats.map(([label, value, sub, icon, color]) => <article className="stat-card" key={label}><div className={`stat-icon ${color}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong><small className={sub.startsWith('+') ? 'positive' : ''}>{sub}</small></div><span className="card-arrow">↗</span></article>)}</div><div className="content-grid"><section className="panel map-panel"><div className="panel-heading"><div><span className="eyebrow">FIELD VIEW · COIMBATORE</span><h3>Live road hazard map</h3></div><button className="text-button" onClick={() => onToast('Coimbatore map view opened')}>View full map ↗</button></div><CoimbatoreMap compact onToast={onToast} /></section><section className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">LAST 7 DAYS</span><h3>Meals distributed</h3></div><button className="more-button">•••</button></div><div className="chart-value">{stats[1][1]} <span>+12.5%</span></div><ResponsiveContainer width="100%" height={180}><BarChart data={[{d:'Mon',v:68},{d:'Tue',v:88},{d:'Wed',v:72},{d:'Thu',v:108},{d:'Fri',v:92},{d:'Sat',v:124},{d:'Sun',v:146}]}><CartesianGrid vertical={false} stroke="#e8eef4" /><XAxis dataKey="d" axisLine={false} tickLine={false} tick={{fill:'#8997a5',fontSize:12}} /><YAxis hide /><Tooltip cursor={{fill:'#f5f8fa'}} /><Bar dataKey="v" fill="#f28c28" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer></section></div><div className="content-grid lower"><section className="panel"><div className="panel-heading"><div><span className="eyebrow">NEEDS ATTENTION</span><h3>Recent incidents</h3></div><button className="text-button" onClick={() => onToast('Incident center opened')}>See all ↗</button></div><div className="incident-list">{seed.incidents.map(i => <div className="incident" key={i.title}><div className={`incident-icon ${i.color}`}>{i.type === 'Camp' ? '⛺' : i.type === 'Hazard' ? '⚠' : '!'}</div><div className="incident-info"><strong>{i.title}</strong><span>{i.place}</span></div><span className={`badge ${i.color}`}>{i.severity}</span><small>{i.time}</small></div>)}</div></section><section className="panel quick-panel"><div className="panel-heading"><div><span className="eyebrow">QUICK ACTIONS</span><h3>What do you need?</h3></div></div><div className="quick-grid"><button onClick={onRequest}><span>🍲</span><strong>Request food</strong><small>Get matched with a donation</small></button><button onClick={() => onToast('Hazard report form opened')}><span>⚠</span><strong>Report hazard</strong><small>Alert nearby responders</small></button><button onClick={() => onToast('Donation workflow opened')}><span>♡</span><strong>Make a donation</strong><small>Support verified NGOs</small></button><button onClick={() => onToast('Camp directory opened')}><span>⛺</span><strong>Find a camp</strong><small>View nearby safe places</small></button></div></section></div></div>;
}

const coimbatoreHazards = [
  { position: [11.0168, 76.9558], road: 'Avinashi Road', type: 'Waterlogging', severity: 'High', status: 'Reported', detail: 'Slow traffic near the flyover after heavy rain.' },
  { position: [11.0046, 76.9616], road: 'Trichy Road', type: 'Road obstruction', severity: 'Critical', status: 'Under verification', detail: 'Reported obstruction near Sungam junction.' },
  { position: [11.0328, 76.9517], road: 'Mettupalayam Road', type: 'Damaged road', severity: 'Moderate', status: 'Verified', detail: 'Potholes reported near Saibaba Colony.' },
  { position: [10.9925, 76.9598], road: 'Pollachi Main Road', type: 'Fallen tree', severity: 'High', status: 'Reported', detail: 'Single-lane obstruction reported by a user.' }
];

const roadHazardRoutes = [
  { route: 'Trichy Road', segment: 'Sungam Junction → Ramanathapuram', condition: 'Road obstruction', status: 'No travel', severity: 'Critical', updated: '8 min ago' },
  { route: 'Avinashi Road', segment: 'Hope College → Airport', condition: 'Severe waterlogging', status: 'Avoid route', severity: 'High', updated: '15 min ago' },
  { route: 'Mettupalayam Road', segment: 'Saibaba Colony → Kavundampalayam', condition: 'Damaged road / potholes', status: 'Use caution', severity: 'Moderate', updated: '32 min ago' },
  { route: 'Pollachi Main Road', segment: 'Ukkadam → Sundakkamuthur', condition: 'Fallen tree obstruction', status: 'No travel', severity: 'High', updated: '44 min ago' }
];

function hazardIcon(severity) {
  const color = severity === 'Critical' ? '#d9544d' : severity === 'High' ? '#ed912c' : '#e0b12d';
  return L.divIcon({ className: 'hazard-marker', html: `<span style="background:${color}">⚠</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });
}

function CoimbatoreMap({ compact = false, onToast }) {
  return <div className={compact ? 'leaflet-map compact-map' : 'leaflet-map'}>
    <MapContainer center={[11.0168, 76.9558]} zoom={12} scrollWheelZoom={!compact}>
      <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <CircleMarker center={[11.0168, 76.9558]} radius={9} pathOptions={{ color: '#1b6c8f', fillColor: '#55b8d1', fillOpacity: .9 }}>
        <Popup><strong>Coimbatore response hub</strong><br />Operational coordination centre</Popup>
      </CircleMarker>
      {coimbatoreHazards.map(hazard => <Marker key={hazard.road} position={hazard.position} icon={hazardIcon(hazard.severity)}>
        <Popup><div className="hazard-popup"><strong>{hazard.road}</strong><span className={`badge ${hazard.severity === 'Critical' ? 'red' : hazard.severity === 'High' ? 'orange' : 'yellow'}`}>{hazard.severity}</span><p>{hazard.type} · {hazard.status}</p><small>{hazard.detail}</small><button onClick={() => onToast?.(`Hazard marked for review: ${hazard.road}`)}>Review report</button></div></Popup>
      </Marker>)}
    </MapContainer>
    <div className="map-data-note"><span><i className="dot orange"></i>Road hazards</span><span><i className="dot blue-dot"></i>Response hub</span><small>Reported records · Coimbatore</small></div>
  </div>;
}

function ModuleView({ active, camps, requests, onRequest, onToast }) {
  const title = active === 'Food distribution' ? 'Food distribution queue' : active === 'Relief camps' ? 'Relief camp network' : active === 'Live disaster map' ? 'Live disaster map' : active;
  if (active === 'Live disaster map') return <div className="page"><section className="hero compact"><div><span className="live-pill"><i></i> REPORTED HAZARDS · COIMBATORE</span><h2>Live disaster map</h2><p>Explore reported road hazards around Coimbatore. Verify records before dispatch.</p></div><button className="primary" onClick={() => onToast('Hazard report form opened')}>＋ Report hazard</button></section><section className="panel map-module"><div className="panel-heading"><div><span className="eyebrow">OPENSTREETMAP · LEAFLET</span><h3>Road hazard monitoring</h3></div><span className="badge orange">4 reported hazards</span></div><CoimbatoreMap onToast={onToast} /></section></div>;
  if (active === 'Road hazards') return <div className="page"><section className="hero compact"><div><span className="live-pill"><i></i> ROUTE STATUS · COIMBATORE</span><h2>Road hazards</h2><p>Track damaged, blocked, and unsafe routes before volunteers travel.</p></div><button className="primary" onClick={() => onToast('Hazard report form opened')}>＋ Report hazard</button></section><section className="panel route-panel"><div className="panel-heading"><div><span className="eyebrow">TRAVEL ADVISORY</span><h3>Routes requiring attention</h3></div><span className="badge red">2 no-travel routes</span></div><div className="route-list">{roadHazardRoutes.map(route => <article className="route-row" key={route.route}><div className={`route-status ${route.status === 'No travel' ? 'closed' : route.status === 'Avoid route' ? 'avoid' : 'caution'}`}>{route.status === 'No travel' ? '×' : '!'}</div><div className="route-info"><div className="route-title"><strong>{route.route}</strong><span className={`badge ${route.severity === 'Critical' ? 'red' : route.severity === 'High' ? 'orange' : 'yellow'}`}>{route.severity}</span></div><p>{route.segment}</p><small>{route.condition} · Updated {route.updated}</small></div><div className="route-action"><span className={`travel-status ${route.status === 'No travel' ? 'blocked' : route.status === 'Avoid route' ? 'avoid' : 'open'}`}>{route.status}</span><button className="row-action" onClick={() => onToast(`${route.route} report opened`)}>View report</button></div></article>)}</div></section></div>;
  return <div className="page"><section className="hero compact"><div><span className="live-pill"><i></i> LIVE WORKSPACE</span><h2>{title}</h2><p>Coordinate verified field operations with your response partners.</p></div><button className="primary" onClick={active === 'Food distribution' ? onRequest : () => onToast(`${active} workflow opened`)}>＋ Create new</button></section>{active === 'Relief camps' ? <div className="camp-grid">{camps.map(c => <article className="camp-card" key={c.name}><div className="camp-top"><span className="camp-symbol">⛺</span><span className={`badge ${c.status === 'Active' ? 'green' : 'orange'}`}>{c.status}</span></div><h3>{c.name}</h3><p>⌖ {c.location}</p><div className="progress-label"><span>Occupancy</span><strong>{c.occupancy}%</strong></div><div className="progress"><i style={{width:`${c.occupancy}%`}}></i></div><div className="camp-meta"><span>Capacity <b>{c.capacity}</b></span><span>Supplies <b>{c.supplies}</b></span></div></article>)}</div> : active === 'Food distribution' ? <section className="panel"><div className="panel-heading"><div><span className="eyebrow">QUEUE</span><h3>Assistance requests</h3></div><button className="text-button" onClick={onRequest}>＋ Add request</button></div><div className="table-wrap"><table><thead><tr><th>Request ID</th><th>Family</th><th>People</th><th>Urgency</th><th>Status</th><th></th></tr></thead><tbody>{requests.map(r => <tr key={r.id}><td><strong>{r.id}</strong></td><td>{r.family}</td><td>{r.people}</td><td><span className={`badge ${r.urgency === 'Critical' ? 'red' : 'orange'}`}>{r.urgency}</span></td><td><span className="status-dot"></span>{r.status}</td><td><button className="row-action" onClick={() => onToast('Request details opened')}>View</button></td></tr>)}</tbody></table></div></section> : <section className="panel placeholder-module"><div className="large-module-icon">{active === 'Live disaster map' ? '◉' : active === 'Road hazards' ? '⚠' : '▥'}</div><h3>{active} is ready for live data</h3><p>The connected API workspace will populate verified records, filters and actions here.</p><button className="secondary" onClick={() => onToast('Demo workflow started')}>Explore workflow</button></section>}</div>;
}

createRoot(document.getElementById('root')).render(<App />);
