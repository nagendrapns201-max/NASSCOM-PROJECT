import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Input from '../components/Input';
import Button from '../components/Button';

const Profile = () => {
  const { user, updateUserState } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    organizationName: user?.organizationName || '',
    currentPassword: '',
    newPassword: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        organizationName: formData.organizationName
      };
      if (formData.newPassword) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
      }

      const { data } = await api.put('/auth/profile', payload);
      updateUserState(data.data);
      setMessage('Profile updated successfully.');
      setFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            My Account
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your personal profile details and security settings.
          </p>
        </div>

        <Card>
          <div className="space-y-6">
            <div className="flex items-center space-x-4 pb-5 border-b border-slate-800">
              <div className="h-16 w-16 rounded-full bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-amber-300 text-2xl font-bold">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-100">{user?.name}</h3>
                <p className="text-xs text-slate-400">{user?.email}</p>
                <Badge variant="primary">{user?.role}</Badge>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {message && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-lg">
                  {message}
                </div>
              )}
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <Input
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                <Input
                  label="Address / City"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              {user?.role === 'organizer' && (
                <Input
                  label="Organization / Temple Trust Name"
                  value={formData.organizationName}
                  onChange={(e) =>
                    setFormData({ ...formData, organizationName: e.target.value })
                  }
                />
              )}

              <div className="pt-4 border-t border-slate-800 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Change Password (Optional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Current Password"
                    type="password"
                    value={formData.currentPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, currentPassword: e.target.value })
                    }
                    placeholder="••••••••"
                  />
                  <Input
                    label="New Password"
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, newPassword: e.target.value })
                    }
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
