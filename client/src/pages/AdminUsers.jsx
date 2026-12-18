import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Input from '../components/Input';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import { Edit3, Trash2 } from 'lucide-react';

const roleBadgeVariant = {
  admin: 'danger',
  organizer: 'warning',
  devotee: 'primary'
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    organizationName: '',
    role: 'devotee',
    isActive: true
  });
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', {
        params: { role, status, search, page, limit: 10 }
      });
      setUsers(data.data || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setLoading(false);
    }
  }, [role, status, search, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openEditModal = (u) => {
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      organizationName: u.organizationName || '',
      role: u.role || 'devotee',
      isActive: u.isActive !== false
    });
    setEditError('');
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    setEditError('');
    try {
      await api.put(`/admin/users/${editingUser._id}`, editForm);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      console.error('Failed to delete user', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            Manage Devotees & Organizers
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Inspect registered devotees, temple organizers, and update account details or access status.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, phone, or organization..."
            />
          </div>
          <Select
            name="role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            placeholder="All Roles"
            options={[
              { value: 'devotee', label: 'Devotees' },
              { value: 'organizer', label: 'Temple Organizers' },
              { value: 'admin', label: 'Administrators' }
            ]}
          />
          <Select
            name="status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            placeholder="All Statuses"
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' }
            ]}
          />
        </div>

        {loading ? (
          <div className="py-16">
            <Loader size="lg" />
          </div>
        ) : (
          <>
            <Table
              headers={['User', 'Role', 'Phone / Organization', 'Status', 'Joined', 'Actions']}
              data={users}
              emptyMessage="No users matched your filters."
              renderRow={(u) => (
                <tr key={u._id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 text-sm">
                    <div className="font-semibold text-slate-100">{u.name}</div>
                    <div className="text-xs text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={roleBadgeVariant[u.role] || 'info'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-300">
                    <div>{u.phone || '—'}</div>
                    {u.organizationName && (
                      <div className="text-amber-300/90 mt-0.5">{u.organizationName}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={u.isActive ? 'success' : 'danger'}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditModal(u)}
                        className="flex items-center space-x-1"
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </Button>
                      {u.role !== 'admin' && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteTarget(u)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            />

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* Edit User Modal */}
      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={`Update User — ${editingUser?.name || ''}`}
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          {editError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">
              {editError}
            </div>
          )}

          <Input
            label="Full Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />

          <Input
            label="Email Address"
            type="email"
            value={editForm.email}
            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            required
          />

          <Input
            label="Phone Number"
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />

          <Input
            label="Organization Name (for Organizers)"
            value={editForm.organizationName}
            onChange={(e) =>
              setEditForm({ ...editForm, organizationName: e.target.value })
            }
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Role"
              value={editForm.role}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
              options={[
                { value: 'devotee', label: 'Devotee' },
                { value: 'organizer', label: 'Temple Organizer' },
                { value: 'admin', label: 'Administrator' }
              ]}
            />

            <Select
              label="Account Status"
              value={editForm.isActive ? 'true' : 'false'}
              onChange={(e) =>
                setEditForm({ ...editForm, isActive: e.target.value === 'true' })
              }
              options={[
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Inactive' }
              ]}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Updating...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete User Account?"
        message={`Are you sure you want to delete ${deleteTarget?.name} (${deleteTarget?.email})?`}
        confirmText="Delete User"
        onConfirm={handleDeleteUser}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default AdminUsers;
