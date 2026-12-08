import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const emptyPasswordForm = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function Profile() {
  const { customer, updateCustomer } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState({ name: customer?.name || '', phone: customer?.phone || '', email: customer?.email || '' });
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    api.get('/auth/me')
      .then((data) => setProfile({ name: data.customer.name, phone: data.customer.phone, email: data.customer.email }))
      .catch(() => toast('Unable to refresh account details.', 'error'));
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const data = await api.patch('/auth/profile', { name: profile.name, phone: profile.phone });
      setProfile({ name: data.customer.name, phone: data.customer.phone, email: data.customer.email });
      updateCustomer(data.customer);
      toast('Profile details saved.', 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const data = await api.patch('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm(emptyPasswordForm);
      toast(data.message, 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="page profile-page">
      <div className="page-hd">
        <h1>Account Settings</h1>
        <p>Keep your delivery contact details current and protect your SwiftParcel account.</p>
      </div>

      <div className="profile-grid">
        <form className="card" onSubmit={saveProfile}>
          <div className="settings-title"><span>👤</span><div><h2>Personal details</h2><p>These details are used for parcel notifications.</p></div></div>
          <div className="fg"><label>Full Name</label><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} minLength="2" required autoComplete="name" /></div>
          <div className="fg"><label>Email Address</label><input value={profile.email} disabled aria-readonly="true" /></div>
          <div className="fg"><label>Mobile Number</label><input type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} inputMode="numeric" pattern="[6-9][0-9]{9}" minLength="10" maxLength="10" required autoComplete="tel" /><div className="fg-hint">10 digits, starting with 6, 7, 8, or 9.</div></div>
          <button className="btn btn-primary" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save Details'}</button>
        </form>

        <form className="card" onSubmit={changePassword}>
          <div className="settings-title"><span>🔒</span><div><h2>Password & security</h2><p>Use a unique, strong password for your account.</p></div></div>
          <div className="fg"><label>Current Password</label><input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required autoComplete="current-password" /></div>
          <div className="fg"><label>New Password</label><input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required autoComplete="new-password" /><div className="fg-hint">8+ characters with uppercase, lowercase, and a number.</div></div>
          <div className="fg"><label>Confirm New Password</label><input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required autoComplete="new-password" /></div>
          <button className="btn btn-primary" disabled={savingPassword}>{savingPassword ? 'Updating…' : 'Change Password'}</button>
        </form>
      </div>
    </div>
  );
}
