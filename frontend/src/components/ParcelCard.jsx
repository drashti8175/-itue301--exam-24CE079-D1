const S = {
  booked:             { cls:'b-booked',    label:'Booked' },
  'in-transit':       { cls:'b-transit',   label:'In Transit' },
  'out-for-delivery': { cls:'b-ofd',       label:'Out for Delivery' },
  delivered:          { cls:'b-delivered', label:'Delivered' },
  cancelled:          { cls:'b-cancelled', label:'Cancelled' },
};

// Purely presentational — never calls API itself
// Required props: trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, originHub, bookedOn }) {
  const s = S[status] || S.cancelled;
  return (
    <div className="pc">
      <div className="pc-top">
        <span className="pc-tid">{trackingId}</span>
        <div className="pc-badges">
          <span className={`badge ${s.cls}`}>{s.label}</span>
          {serviceType === 'express' && <span className="badge b-express">⚡ Express</span>}
        </div>
      </div>

      <div className="pc-body">
        {originHub && <div className="pc-detail"><span className="pc-dl">From</span><span className="pc-dv">{originHub}</span></div>}
        <div className="pc-detail"><span className="pc-dl">To</span><span className="pc-dv">{destinationCity}</span></div>
        <div className="pc-detail"><span className="pc-dl">Weight</span><span className="pc-dv">{weightKg} kg</span></div>
        <div className="pc-detail"><span className="pc-dl">Service</span><span className="pc-dv" style={{textTransform:'capitalize'}}>{serviceType}</span></div>
        {bookedOn && <div className="pc-detail"><span className="pc-dl">Booked</span><span className="pc-dv">{new Date(bookedOn).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span></div>}
      </div>

      <div className="pc-foot">
        <div className="pc-charge">₹{charge}<span>total</span></div>
        {status === 'booked' && (
          <button className="btn btn-danger btn-sm" onClick={() => onCancel(trackingId)}>Cancel Parcel</button>
        )}
      </div>
    </div>
  );
}
