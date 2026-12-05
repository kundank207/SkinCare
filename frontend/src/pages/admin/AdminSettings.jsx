import { useState } from 'react';
import { api, getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminSettings() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profile);
      await refreshUser();
      addToast('Admin profile updated.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  const changePwd = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      addToast('Admin password updated.');
    } catch (err) {
      addToast(getApiErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-olive-deep">Owner Profile &amp; Security</h1>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <form onSubmit={saveProfile} className="card-luxury p-6 space-y-4">
          <h2 className="font-serif text-xl text-olive-deep">Profile Information</h2>
          <input required placeholder="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-luxury" />
          <input disabled value={user?.email || ''} className="input-luxury bg-beige/40 opacity-75" />
          <input placeholder="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-luxury" />
          <button type="submit" className="btn-primary">Save Profile</button>
        </form>

        <form onSubmit={changePwd} className="card-luxury p-6 space-y-4">
          <h2 className="font-serif text-xl text-olive-deep">Change Owner Password</h2>
          <input type="password" required placeholder="Current Password" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} className="input-luxury" />
          <input type="password" required placeholder="New Password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} className="input-luxury" />
          <button type="submit" className="btn-outline">Update Password</button>
        </form>
      </div>
    </div>
  );
}
