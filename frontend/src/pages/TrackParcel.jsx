import { useState } from 'react';

const FLOW = ['booked','in-transit','out-for-delivery','delivered'];
const FLOW_LABELS = { booked:'Booked', 'in-transit':'In Transit', 'out-for-delivery':'Out for Delivery', delivered:'Delivered' };
const FLOW_ICONS  = { booked:'📦', 'in-transit':'🚚', 'out-for-delivery':'🛵', delivered:'✅' };
const FLOW_DESC   = {
  booked:             'Your parcel has been booked and is awaiting pickup.',
  'in-transit':       'Your parcel is on its way to the destination hub.',
  'out-for-delivery': 'Your parcel is out for delivery to your address.',
  delivered:          'Your parcel has been successfully delivered.',
};

const BASE = import.meta.env.VITE_API_URL;

export default function TrackParcel() {
  const [tid, setTid]       = useState('');
  const [result, setResult] = useState(null);
  const [err, setErr]       = useState('');
  const [busy, setBusy]     = useState(false);

  const search = async (e) => {
    e.preventDefault();
    if (!tid.trim()) return;
    setErr(''); setResult(null); setBusy(true);
    try {
      const res = await fetch(`${BASE}/parcels/track/${tid.trim().toUpperCase()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Parcel not found');
      setResult(data);
    } catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  const currentIdx = result ? FLOW.indexOf(result.status) : -1;
  const isCancelled = result?.status === 'cancelled';

  return (
    <div className="page">
      <div className="track-hero">
        <h1>Track Your Parcel</h1>
        <p>Enter your tracking ID to get real-time delivery status updates.</p>
        <form onSubmit={search} className="track-input-row">
          <input
            className="fg"
            style={{flex:1,padding:'.65rem .95rem',border:'1.5px solid var(--border)',borderRadius:'var(--r)',fontSize:'.875rem',outline:'none',fontFamily:'JetBrains Mono,monospace',letterSpacing:'.03em',boxShadow:'var(--sh-xs)'}}
            value={tid}
            onChange={e=>setTid(e.target.value.toUpperCase())}
            placeholder="e.g. SP17234560001"
            required
          />
          <button className="btn btn-primary" disabled={busy}>
            {busy ? <><span className="btn-spin"/>Searching…</> : '🔍 Track'}
          </button>
        </form>
      </div>

      {err && (
        <div className="alert alert-err">
          <span className="alert-icon">⚠</span><span>{err}</span>
        </div>
      )}

      {result && (
        <div className="track-result card">
          <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap',gap:'1rem',marginBottom:'1.5rem'}}>
            <div>
              <div style={{fontSize:'.72rem',fontWeight:600,color:'var(--text-4)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:'.3rem'}}>Tracking ID</div>
              <div style={{fontFamily:'JetBrains Mono,monospace',fontSize:'1.1rem',fontWeight:700,color:'var(--sky-d)'}}>{result.trackingId}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:'.72rem',fontWeight:600,color:'var(--text-4)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:'.3rem'}}>Destination</div>
              <div style={{fontSize:'.95rem',fontWeight:700,color:'var(--text)'}}>{result.destinationCity}</div>
            </div>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))',gap:'.5rem',marginBottom:'1.75rem',padding:'1rem',background:'var(--gray-25)',borderRadius:'var(--r)',border:'1px solid var(--border)'}}>
            {[
              ['Weight', `${result.weightKg} kg`],
              ['Service', result.serviceType],
              ['Charge', `₹${result.charge}`],
              ['Booked', new Date(result.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short'})],
            ].map(([l,v]) => (
              <div key={l}>
                <div style={{fontSize:'.68rem',fontWeight:600,color:'var(--text-4)',textTransform:'uppercase',letterSpacing:'.05em'}}>{l}</div>
                <div style={{fontSize:'.875rem',fontWeight:600,color:'var(--text-2)',textTransform:'capitalize',marginTop:'.15rem'}}>{v}</div>
              </div>
            ))}
          </div>

          {isCancelled ? (
            <div className="alert alert-err"><span className="alert-icon">✕</span><span>This parcel has been cancelled.</span></div>
          ) : (
            <div className="track-timeline">
              {FLOW.map((step, i) => {
                const done   = i < currentIdx;
                const active = i === currentIdx;
                return (
                  <div className="tl-step" key={step}>
                    <div className={`tl-dot${done?' done':active?' active':''}`}>
                      {done ? '✓' : active ? FLOW_ICONS[step] : <span style={{fontSize:'.6rem',color:'var(--text-4)'}}>{i+1}</span>}
                    </div>
                    <div className="tl-content">
                      <div className={`tl-label${active?' active':done?' done':''}`}>{FLOW_LABELS[step]}</div>
                      {active && <div className="tl-sub">{FLOW_DESC[step]}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {!result && !err && (
        <div className="empty">
          <div className="empty-icon">🔍</div>
          <h3>Enter a tracking ID above</h3>
          <p>Your tracking ID was sent to you when you booked the parcel. It starts with SP.</p>
        </div>
      )}
    </div>
  );
}
