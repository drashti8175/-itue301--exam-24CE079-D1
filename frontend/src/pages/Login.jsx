import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function Login() {
  const [mode, setMode]   = useState('login');
  const [loginType, setLoginType] = useState('customer');
  const [name, setName]   = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass]   = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [phone, setPhone] = useState('');
  const [err, setErr]     = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy]   = useState(false);
  const { login }         = useAuth();
  const navigate          = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setNotice('');
    if (mode === 'register' && pass !== confirmPass) {
      setErr('Passwords do not match. Please enter them again.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', { name, email, password: pass, phone });
        setMode('login'); setLoginType('customer'); setName(''); setPhone(''); setPass(''); setConfirmPass('');
        setNotice('Your customer account is ready. Sign in with your email and password.');
        return;
      }
      const d = await api.post('/auth/login', { email, password: pass });
      login(d.token, d.customer);
      navigate(d.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  };

  const fillAgent = () => {
    setEmail('agent@swiftparcel.com');
    setPass('agent123');
    setMode('login'); setLoginType('agent'); setErr(''); setNotice('');
  };

  const chooseLogin = (type) => {
    setMode('login');
    setLoginType(type);
    setErr('');
    setNotice('');
    if (type === 'agent') {
      setEmail('agent@swiftparcel.com');
      setPass('agent123');
    } else {
      setEmail('');
      setPass('');
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-left">
        <div className="al-brand">
          <div className="al-brand-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
              <rect x="9" y="11" width="14" height="10" rx="2"/>
              <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            </svg>
          </div>
          SwiftParcel
        </div>
        <div className="al-content">
          <h2>Courier management,<br/>reimagined.</h2>
          <p>Book parcels, track shipments in real-time, and manage your entire delivery network from one platform.</p>
          <div className="al-features">
            {[
              ['📦','Instant parcel booking with live charge calculation'],
              ['🗺️','Real-time status tracking across all hubs'],
              ['⚡','Express delivery with priority handling'],
              ['🔔','Automated booking notification simulation'],
            ].map(([icon, text]) => (
              <div className="al-feat" key={text}>
                <span className="al-feat-icon">{icon}</span>
                <span className="al-feat-text">{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="al-footer">© 2026 SwiftParcel · ITUE301 Set A · 24CE079</div>
      </div>

      <div className="auth-right">
        <div className="auth-wrap">
          <div className="auth-hd">
            <h1>{mode === 'login' ? `${loginType === 'customer' ? 'Customer' : 'Agent'} sign in` : 'Create your customer account'}</h1>
            <p>{mode === 'login'
              ? loginType === 'customer' ? 'Sign in to book, manage, and track your parcels.' : 'Sign in to manage hubs and update parcel deliveries.'
              : 'Create an account to book and manage your SwiftParcel deliveries.'}</p>
          </div>

          {mode === 'login' && (
            <div className="auth-role-tabs" aria-label="Choose sign in type">
              <button type="button" className={`auth-role-tab${loginType === 'customer' ? ' on' : ''}`} onClick={() => chooseLogin('customer')} aria-pressed={loginType === 'customer'}>
                Customer Sign In
              </button>
              <button type="button" className={`auth-role-tab${loginType === 'agent' ? ' on' : ''}`} onClick={() => chooseLogin('agent')} aria-pressed={loginType === 'agent'}>
                Agent Sign In
              </button>
            </div>
          )}

          {err && (
            <div className="alert alert-err">
              <span className="alert-icon">⚠</span><span>{err}</span>
            </div>
          )}
          {notice && <div className="alert alert-ok"><span className="alert-icon">✓</span><span>{notice}</span></div>}

          <form onSubmit={submit}>
            {mode === 'register' && (
              <>
                <div className="fg">
                  <label>Full Name</label>
                  <input value={name} onChange={e=>setName(e.target.value)} placeholder="Rahul Sharma" required autoFocus />
                </div>
                <div className="fg">
                  <label>Mobile Number</label>
                  <input type="tel" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="9876543210" inputMode="numeric" pattern="[6-9][0-9]{9}" minLength="10" maxLength="10" title="Enter a valid 10-digit Indian mobile number" required autoComplete="tel" />
                  <div className="fg-hint">Use a 10-digit Indian mobile number starting with 6, 7, 8, or 9.</div>
                </div>
              </>
            )}
            <div className="fg">
              <label>Email Address</label>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder={loginType === 'agent' ? 'agent@swiftparcel.com' : 'you@example.com'} required autoFocus={mode==='login'} autoComplete="email" />
            </div>
            <div className="fg">
              <label>Password</label>
              <input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Enter your password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              {mode === 'register' && <div className="fg-hint">At least 8 characters, with uppercase, lowercase, and a number.</div>}
            </div>
            {mode === 'register' && (
              <div className="fg">
                <label>Confirm Password</label>
                <input type="password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)} placeholder="Re-enter your password" required autoComplete="new-password" />
              </div>
            )}
            <button className="btn btn-primary btn-full btn-lg" disabled={busy} style={{marginTop:'.4rem'}}>
              {busy ? <><span className="btn-spin"/>Please wait…</> : mode==='login' ? `Sign In as ${loginType === 'customer' ? 'Customer' : 'Agent'}` : 'Create Customer Account'}
            </button>
          </form>

          {mode === 'login' && loginType === 'agent' && (
            <>
              <div className="auth-div">seeded development account</div>
              <div className="demo-grid">
                <button className="demo-btn" onClick={fillAgent}>
                  <span className="demo-role">🛵 Agent</span>
                  <span className="demo-email">agent@swiftparcel.com</span>
                </button>
              </div>
            </>
          )}

          <div className="auth-sw">
            {mode === 'login' && loginType === 'customer' && <>New to SwiftParcel? <a onClick={()=>{setMode('register');setErr('');setNotice('')}}>Create a customer account</a></>}
            {mode === 'login' && loginType === 'agent' && <>Need to book a parcel? <a onClick={()=>chooseLogin('customer')}>Customer sign in</a></>}
            {mode === 'register' && <>Already have an account? <a onClick={()=>chooseLogin('customer')}>Customer sign in</a></>}
          </div>
        </div>
      </div>
    </div>
  );
}
