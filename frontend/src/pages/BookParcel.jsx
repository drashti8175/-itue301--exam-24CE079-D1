import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const calc = (w, s) => {
  const n = parseFloat(w);
  if (!n || n <= 0) return null;
  return Math.round((50 + 20 * n) * (s === 'express' ? 1.5 : 1));
};

const DESTINATION_CITIES = [
  'Ahmedabad', 'Amritsar', 'Bengaluru', 'Bhopal', 'Chandigarh', 'Chennai',
  'Coimbatore', 'Delhi', 'Goa', 'Hyderabad', 'Indore', 'Jaipur', 'Kanpur',
  'Kochi', 'Kolkata', 'Lucknow', 'Mumbai', 'Nagpur', 'Pune', 'Surat', 'Vadodara', 'Visakhapatnam',
];

export default function BookParcel() {
  const [hubs, setHubs]   = useState([]);
  const [hub, setHub]     = useState('');
  const [dest, setDest]   = useState('');
  const [wt, setWt]       = useState('');
  const [svc, setSvc]     = useState('standard');
  const [err, setErr]     = useState('');
  const [tid, setTid]     = useState('');
  const [busy, setBusy]   = useState(false);
  const navigate          = useNavigate();

  useEffect(() => {
    api.get('/hubs').then(d => setHubs(d.hubs.filter(h => h.isOperational))).catch(() => {});
  }, []);

  // Derived during render — NOT stored in state (exam requirement)
  const est = calc(wt, svc);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setTid(''); setBusy(true);
    try {
      const d = await api.post('/parcels', { originHubId: hub, destinationCity: dest, weightKg: parseFloat(wt), serviceType: svc });
      setTid(d.parcel.trackingId);
      setHub(''); setDest(''); setWt(''); setSvc('standard');
    } catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  const FLOW = [
    { label: 'Booked',           color: '#2563eb' },
    { label: 'In Transit',       color: '#d97706' },
    { label: 'Out for Delivery', color: '#7c3aed' },
    { label: 'Delivered',        color: '#059669' },
  ];

  return (
    <div className="page">
      <div className="page-hd">
        <h1>Book a Parcel</h1>
        <p>Fill in shipment details — charge is calculated live and confirmed server-side on submit.</p>
      </div>

      <div className="book-grid" style={{display:'grid',gridTemplateColumns:'1fr 290px',gap:'1.4rem',alignItems:'start'}}>

        <div className="card">
          {err && <div className="alert alert-err"><span className="alert-icon">⚠</span><span>{err}</span></div>}

          {tid && (
            <div className="success-box">
              <div className="success-lbl">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Parcel Booked Successfully
              </div>
              <div className="success-tid">{tid}</div>
              <div style={{display:'flex',gap:'.55rem',marginTop:'.8rem'}}>
                <button className="btn btn-success btn-sm" onClick={()=>navigate('/my-parcels')}>View My Parcels</button>
                <button className="btn btn-ghost btn-sm" onClick={()=>setTid('')}>Book Another</button>
              </div>
            </div>
          )}

          <div className="charge-prev">
            <div>
              <div className="cp-lbl">Estimated Charge</div>
              <div className="cp-sub">Updates as you type · server confirms on submit</div>
            </div>
            <div className="cp-amt">{est !== null ? `₹${est}` : '—'}</div>
          </div>

          <form onSubmit={submit}>
            <div className="fg">
              <label>Origin Hub</label>
              <select value={hub} onChange={e=>setHub(e.target.value)} required>
                <option value="">Select an operational hub…</option>
                {hubs.map(h => <option key={h._id} value={h._id}>{h.name} — {h.city} ({h.pincode})</option>)}
              </select>
              <div className="fg-hint">Only operational hubs are available for new bookings.</div>
            </div>
            <div className="fg">
              <label>Destination City</label>
              <input list="destination-cities" value={dest} onChange={e=>setDest(e.target.value)} placeholder="Search or type any city" required />
              <datalist id="destination-cities">
                {[...new Set([...hubs.map(h => h.city), ...DESTINATION_CITIES])].sort().map(city => <option key={city} value={city} />)}
              </datalist>
              <div className="fg-hint">Choose a suggested city or type another Indian city.</div>
            </div>
            <div className="form-row">
              <div className="fg">
                <label>Weight (kg)</label>
                <input type="number" step="0.1" min="0.1" max="30" value={wt} onChange={e=>setWt(e.target.value)} placeholder="2.5" required />
                <div className="fg-hint">Min 0.1 kg · Max 30 kg</div>
              </div>
              <div className="fg">
                <label>Service Type</label>
                <select value={svc} onChange={e=>setSvc(e.target.value)}>
                  <option value="standard">Standard</option>
                  <option value="express">Express (+50% charge)</option>
                </select>
              </div>
            </div>
            <button className="btn btn-primary btn-full" disabled={busy} style={{marginTop:'.4rem'}}>
              {busy ? <><span className="btn-spin"/>Booking…</> : 'Book Parcel'}
            </button>
          </form>
        </div>

        <div>
          <div className="sb-card">
            <div className="sb-title">Charge Formula</div>
            <div className="mono">
              <div><span className="k">Standard: </span><span className="v">₹50 + ₹20 × kg</span></div>
              <div><span className="k">Express:  </span><span className="ve">× 1.5 multiplier</span></div>
            </div>
            {wt && (
              <div style={{marginTop:'.8rem',paddingTop:'.8rem',borderTop:'1px solid var(--border)'}}>
                <div className="mono" style={{color:'var(--text-3)'}}>
                  = (50 + 20 × {wt}){svc==='express'?' × 1.5':''}
                </div>
                <div className="mono" style={{color:'var(--brand)',fontWeight:700}}>= ₹{est ?? '—'}</div>
              </div>
            )}
          </div>

          <div className="sb-card">
            <div className="sb-title">Status Flow</div>
            {FLOW.map((f, i) => (
              <div className="flow-step" key={f.label}>
                <div className="flow-dot" style={{background:f.color}}/>
                <span className="flow-lbl">{f.label}</span>
                {i < FLOW.length - 1 && <span className="flow-arr">↓</span>}
              </div>
            ))}
          </div>

          <div className="sb-card">
            <div className="sb-title">Available Hubs</div>
            {hubs.length === 0
              ? <p style={{fontSize:'.78rem',color:'var(--text-4)'}}>Loading…</p>
              : hubs.map(h => (
                <div key={h._id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'.38rem 0',borderBottom:'1px solid var(--slate-50)'}}>
                  <div>
                    <div style={{fontSize:'.8rem',fontWeight:600,color:'var(--text-2)'}}>{h.city}</div>
                    <div style={{fontSize:'.7rem',color:'var(--text-4)'}}>{h.name}</div>
                  </div>
                  <span className="badge b-op" style={{fontSize:'.62rem'}}>Active</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}
