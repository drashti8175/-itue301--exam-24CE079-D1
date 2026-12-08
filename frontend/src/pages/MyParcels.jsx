import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { useToast } from '../context/ToastContext';

const ALL_S = ['all','booked','in-transit','out-for-delivery','delivered','cancelled'];

export default function MyParcels() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filter, setFilter]   = useState('all');
  const [query, setQuery]     = useState('');
  const [sortBy, setSortBy]   = useState('newest');
  const { logout }            = useAuth();
  const navigate              = useNavigate();
  const toast                 = useToast();

  useEffect(() => {
    api.get('/parcels/my')
      .then(data => setParcels(data.parcels))
      .catch(e => {
        if (e.status === 401) {
          logout(); navigate('/');
        } else {
          setError('Unable to load your parcels. Please try again.');
        }
      })
      .finally(() => setLoading(false));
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
      toast(`Tracking ID ${trackingId} copied.`, 'success');
    } catch {
      toast('Could not copy the tracking ID. Please copy it manually.', 'error');
    }
  };

  // Derived at render time — full array stays in state
  const filtered = parcels.filter((parcel) => {
    const matchesStatus = filter === 'all' || parcel.status === filter;
    const term = query.trim().toLowerCase();
    const matchesSearch = !term || parcel.trackingId.toLowerCase().includes(term) || parcel.destinationCity.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });
  const visible = [...filtered].sort((a, b) => {
    if (sortBy === 'charge-high') return b.charge - a.charge;
    if (sortBy === 'charge-low') return a.charge - b.charge;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const stats = [
    { label:'Total',     value: parcels.length,                                                          color:'#2563eb', sub:'all time' },
    { label:'Active',    value: parcels.filter(p=>!['delivered','cancelled'].includes(p.status)).length, color:'#d97706', sub:'in progress' },
    { label:'Delivered', value: parcels.filter(p=>p.status==='delivered').length,                        color:'#059669', sub:'completed' },
    { label:'Cancelled', value: parcels.filter(p=>p.status==='cancelled').length,                        color:'#dc2626', sub:'voided' },
  ];

  return (
    <div className="page-wide">
      <div className="page-hd-row">
        <div>
          <h1 style={{fontSize:'1.65rem',fontWeight:800,color:'var(--text)',letterSpacing:'-.03em'}}>My Parcels</h1>
          <p style={{color:'var(--text-3)',marginTop:'.3rem',fontSize:'.875rem'}}>Track and manage all your shipments in one place.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
          Book New Parcel
        </Link>
      </div>

      <div className="stats-row">
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-accent" style={{background:s.color}}/>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-val">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="loading-wrap"><div className="spinner"/><span>Loading your parcels…</span></div>
      ) : error ? (
        <div className="alert alert-err"><span className="alert-icon">⚠</span><span>{error}</span></div>
      ) : (
        <>
          <div className="filter-bar">
            <input className="parcel-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tracking ID or destination" aria-label="Search parcels" />
            <span style={{fontSize:'.78rem',fontWeight:600,color:'var(--text-3)'}}>Filter</span>
            <select className="filter-sel" value={filter} onChange={e=>setFilter(e.target.value)}>
              {ALL_S.map(s => (
                <option key={s} value={s}>
                  {s === 'all' ? 'All Statuses' : s.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}
                </option>
              ))}
            </select>
            <select className="filter-sel" value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort parcels">
              <option value="newest">Newest first</option>
              <option value="charge-high">Highest charge</option>
              <option value="charge-low">Lowest charge</option>
            </select>
            <span className="filter-count">{visible.length} result{visible.length!==1?'s':''}</span>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">📭</div>
              <h3>No parcels yet</h3>
              <p>{filter==='all' ? "You haven't booked any parcels yet." : `No parcels with status "${filter.replace(/-/g,' ')}".`}</p>
              {filter==='all' && <Link to="/book" className="btn btn-primary" style={{marginTop:'1.2rem'}}>Book Your First Parcel</Link>}
            </div>
          ) : (
            <div className="parcels-grid">
              {visible.map(p => (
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
          )}
        </>
      )}
    </div>
  );
}
