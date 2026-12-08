import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav>
      <NavLink to="/" className="nav-brand">
        <div className="nav-brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
            <rect x="9" y="11" width="14" height="10" rx="2"/>
            <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
          </svg>
        </div>
        SwiftParcel
      </NavLink>

      <div className="nav-mid">
        <NavLink to="/track" className={({isActive})=>'nav-link'+(isActive?' active':'')}>Track Parcel</NavLink>
        {token && (
          <>
          {role === 'customer' && <>
            <NavLink to="/dashboard"  className={({isActive})=>'nav-link'+(isActive?' active':'')}>Dashboard</NavLink>
            <NavLink to="/book"       className={({isActive})=>'nav-link'+(isActive?' active':'')}>Book Parcel</NavLink>
            <NavLink to="/my-parcels" className={({isActive})=>'nav-link'+(isActive?' active':'')}>My Parcels</NavLink>
          </>}
          {role === 'agent' && (
            <NavLink to="/agent" className={({isActive})=>'nav-link'+(isActive?' active':'')}>Agent Panel</NavLink>
          )}
          </>
        )}
      </div>

      {token && (
        <div className="nav-right">
          <span className="nav-badge">{role}</span>
          <div className="nav-avatar">{customer?.name?.[0]?.toUpperCase() ?? '?'}</div>
          <span className="nav-name">{customer?.name}</span>
          <NavLink to="/profile" className="nav-profile" title="Account settings" aria-label="Account settings">⚙</NavLink>
          <button className="nav-logout" onClick={() => { logout(); navigate('/'); }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
