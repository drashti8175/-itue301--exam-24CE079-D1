import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { useToast } from '../context/ToastContext';

export default function Dashboard() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const { customer } = useAuth();
  const toast = useToast();

  useEffect(() => {
    api.get('/parcels/my').then(data => setParcels(data.parcels)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (trackingId) => {
    const p = parcels.find(x => x.trackingId === trackingId);
    if (!p || !window.confirm('Cancel this parcel?')) return;
    try {
      const data = await api.patch(`/parcels/${p._id}/cancel`);
      setParcels(prev => prev.map(x => x._id === data.parcel._id ? data.parcel : x));
      toast('Parcel cancelled successfully.', 'success');
    } catch (e) { toast(e.message, 'error'); }
  };

  const copyTracking = async (trackingId) => {
    try {
      await navigator.clipboard.writeText(trackingId);
      toast('Tracking ID copied.', 'success');
    } catch {
      toast('Could not copy the tracking ID. Please copy it manually.', 'error');
    }
  };

  const recent = parcels.slice(0, 3);
  const active = parcels.filter(p => !['delivered','cancelled'].includes(p.status)).length;
  const firstName = customer?.name?.split(' ')[0] || 'there';

  const QA = [
    { to:'/book',        icon:'📦', bg:'#f0f9ff', title:'Book a Parcel',    desc:'Schedule a new delivery with live charge preview' },
    { to:'/my-parcels',  icon:'🗂️', bg:'#f0fdfa', title:'My Parcels',       desc:'View and manage all your shipments' },
    { to:'/track',       icon:'🔍', bg:'#fefce8', title:'Track a Parcel',   desc:'Enter a tracking ID to see live status' },
  ];

  return (
    <div className="page-wide">
      <div className="dash-hero">
        <h1>Good day, {firstName} 👋</h1>
        <p>You have <strong>{active}</strong> active shipment{active !== 1 ? 's' : ''} in progress. Here's your delivery overview.</p>
        <div className="dash-hero-actions">
          <Link to="/book" className="btn btn-white">+ Book New Parcel</Link>
          <Link to="/track" className="btn btn-outline-white">Track a Parcel</Link>
        </div>
      </div>

      <div className="stats-row">
        {[
          { label:'Total Parcels', value:parcels.length,                                                          color:'#0ea5e9', sub:'all time' },
          { label:'Active',        value:active,                                                                   color:'#d97706', sub:'in progress' },
          { label:'Delivered',     value:parcels.filter(p=>p.status==='delivered').length,                        color:'#059669', sub:'completed' },
          { label:'Cancelled',     value:parcels.filter(p=>p.status==='cancelled').length,                        color:'#dc2626', sub:'voided' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-accent" style={{background:s.color}}/>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-val">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="quick-actions">
        {QA.map(q => (
          <Link to={q.to} className="qa-card" key={q.to}>
            <div className="qa-icon" style={{background:q.bg}}>{q.icon}</div>
            <div>
              <div className="qa-title">{q.title}</div>
              <div className="qa-desc">{q.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      {!loading && recent.length > 0 && (
        <>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'1rem'}}>
            <h2 style={{fontSize:'1rem',fontWeight:700,color:'var(--text)'}}>Recent Shipments</h2>
            <Link to="/my-parcels" className="btn btn-ghost btn-sm">View All →</Link>
          </div>
          <div className="parcels-grid">
            {recent.map(p => (
              <ParcelCard
                key={p._id}
                trackingId={p.trackingId}
                destinationCity={p.destinationCity}
                weightKg={p.weightKg}
                serviceType={p.serviceType}
                status={p.status}
                charge={p.charge}
                originHub={p.originHubId?.name ? `${p.originHubId.name}, ${p.originHubId.city}` : null}
                bookedOn={p.createdAt}
                onCancel={handleCancel}
              onCopy={copyTracking}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
