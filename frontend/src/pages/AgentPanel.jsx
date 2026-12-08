import { useState, useEffect } from 'react';
import { api } from '../api';

const NEXT = { booked:'in-transit', 'in-transit':'out-for-delivery', 'out-for-delivery':'delivered' };
const BCLS = { booked:'b-booked', 'in-transit':'b-transit', 'out-for-delivery':'b-ofd', delivered:'b-delivered', cancelled:'b-cancelled' };

export default function AgentPanel() {
  const [hubs, setHubs]     = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loadH, setLoadH]   = useState(true);
  const [loadP, setLoadP]   = useState(true);
  const [tab, setTab]       = useState('hubs');
  const [err, setErr]       = useState('');

  useEffect(() => {
    api.get('/hubs').then(data => setHubs(data.hubs)).catch(e=>setErr(e.message)).finally(()=>setLoadH(false));
    api.get('/parcels/agent').then(data => setParcels(data.parcels)).catch(()=>{}).finally(()=>setLoadP(false));
  }, []);

  const toggleHub = async (hub) => {
    try {
      const data = await api.patch(`/hubs/${hub._id}`);
      setHubs(h => h.map(x => x._id===hub._id ? data.hub : x));
    } catch (e) { alert(e.message); }
  };

  const advance = async (parcel) => {
    try {
      const data = await api.patch(`/parcels/${parcel._id}/status`, { status: NEXT[parcel.status] });
      setParcels(prev => prev.map(p => p._id===data.parcel._id ? data.parcel : p));
    } catch (e) { alert(e.message); }
  };

  const opCount  = hubs.filter(h=>h.isOperational).length;
  const offCount = hubs.length - opCount;
  const activeP  = parcels.filter(p=>!['delivered','cancelled'].includes(p.status)).length;

  return (
    <div className="page-wide">
      <div className="agent-hd">
        <div className="agent-hd-left">
          <div className="agent-hd-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
            </svg>
          </div>
          <div>
            <h2>Agent Control Panel</h2>
            <p>Manage hub operations and advance parcel delivery statuses</p>
          </div>
        </div>
        <div className="agent-pills">
          <div className="agent-pill" style={{background:'var(--green-l)',color:'var(--green)',borderColor:'var(--green-b)'}}>
            {opCount} Hubs Online
          </div>
          <div className="agent-pill" style={{background:'var(--slate-50)',color:'var(--slate-400)',borderColor:'var(--slate-100)'}}>
            {offCount} Offline
          </div>
          <div className="agent-pill" style={{background:'var(--amber-l)',color:'var(--amber)',borderColor:'var(--amber-b)'}}>
            {activeP} Active Parcels
          </div>
        </div>
      </div>

      {err && <div className="alert alert-err"><span className="alert-icon">⚠</span><span>{err}</span></div>}

      <div className="tabs">
        <button className={`tab${tab==='hubs'?' on':''}`} onClick={()=>setTab('hubs')}>
          Hub Management
        </button>
        <button className={`tab${tab==='parcels'?' on':''}`} onClick={()=>setTab('parcels')}>
          Parcel Status Updates
          {activeP > 0 && <span className="tab-count">{activeP}</span>}
        </button>
      </div>

      {tab === 'hubs' && (
        loadH ? <div className="loading-wrap"><div className="spinner"/></div> : (
          <div className="hub-grid">
            {hubs.map(hub => (
              <div className="hub-card" key={hub._id}>
                <div className="hub-card-top">
                  <div style={{display:'flex',gap:'.7rem',alignItems:'flex-start'}}>
                    <div className="hub-icon">🏢</div>
                    <div>
                      <div className="hub-name">{hub.name}</div>
                      <div className="hub-city">{hub.city}</div>
                      <div className="hub-pin">{hub.pincode}</div>
                    </div>
                  </div>
                  <div className="tog-wrap">
                    <button className={`tog ${hub.isOperational?'on':'off'}`} onClick={()=>toggleHub(hub)} title={hub.isOperational?'Take offline':'Bring online'}/>
                    <span className="tog-lbl">{hub.isOperational?'Online':'Offline'}</span>
                  </div>
                </div>
                <span className={`badge ${hub.isOperational?'b-op':'b-off'}`}>
                  {hub.isOperational ? 'Operational' : 'Offline'}
                </span>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'parcels' && (
        loadP ? <div className="loading-wrap"><div className="spinner"/></div> :
        parcels.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <h3>No active parcels</h3>
            <p>All parcels have been delivered or no parcels exist yet.</p>
          </div>
        ) : (
          <div className="parcels-grid">
            {parcels.map(p => (
              <div className="pc" key={p._id}>
                <div className="pc-top">
                  <span className="pc-tid">{p.trackingId}</span>
                  <div className="pc-badges">
                    <span className={`badge ${BCLS[p.status]||'b-cancelled'}`}>{p.status.replace(/-/g,' ')}</span>
                    {p.serviceType==='express' && <span className="badge b-express">⚡ Express</span>}
                  </div>
                </div>
                <div className="pc-body">
                  <div className="pc-detail"><span className="pc-dl">To</span><span className="pc-dv">{p.destinationCity}</span></div>
                  <div className="pc-detail"><span className="pc-dl">Weight</span><span className="pc-dv">{p.weightKg} kg</span></div>
                  {p.customerId?.name && <div className="pc-detail"><span className="pc-dl">Customer</span><span className="pc-dv">{p.customerId.name}</span></div>}
                  <div className="pc-detail"><span className="pc-dl">Service</span><span className="pc-dv" style={{textTransform:'capitalize'}}>{p.serviceType}</span></div>
                </div>
                <div className="pc-foot">
                  <div className="pc-charge">₹{p.charge}<span>charge</span></div>
                  {NEXT[p.status]
                    ? <button className="btn btn-primary btn-sm" onClick={()=>advance(p)}>Mark {NEXT[p.status].replace(/-/g,' ')} →</button>
                    : <span style={{fontSize:'.78rem',fontWeight:600,color:'var(--green)'}}>✓ Delivered</span>
                  }
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
