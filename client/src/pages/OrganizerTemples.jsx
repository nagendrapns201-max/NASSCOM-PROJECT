import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { getImageUrl } from '../utils/bookingUtils';
import {
  Plus,
  Edit3,
  Trash2,
  Landmark,
  Sparkles,
  MapPin,
  Clock,
  Upload
} from 'lucide-react';

const emptyTempleForm = {
  name: '',
  deity: '',
  location: '',
  city: '',
  state: '',
  timings: '05:00 AM - 09:00 PM',
  contactPhone: '',
  contactEmail: '',
  description: '',
  imageUrl: '',
  isActive: true
};

const emptyDarshanForm = {
  category: 'Normal Darshan',
  title: '',
  description: '',
  price: 0,
  slotTiming: '06:00 AM - 08:00 AM',
  capacityPerDay: 100,
  isActive: true
};

const OrganizerTemples = () => {
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);

  const [templeModalOpen, setTempleModalOpen] = useState(false);
  const [editingTemple, setEditingTemple] = useState(null);
  const [templeForm, setTempleForm] = useState(emptyTempleForm);
  const [imageFile, setImageFile] = useState(null);
  const [templeError, setTempleError] = useState('');
  const [savingTemple, setSavingTemple] = useState(false);

  const [darshanModalTemple, setDarshanModalTemple] = useState(null);
  const [darshanList, setDarshanList] = useState([]);
  const [editingDarshan, setEditingDarshan] = useState(null);
  const [darshanForm, setDarshanForm] = useState(emptyDarshanForm);
  const [darshanError, setDarshanError] = useState('');
  const [savingDarshan, setSavingDarshan] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchMyTemples = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/temples/my');
      setTemples(data.data || []);
    } catch (err) {
      console.error('Failed to load temples', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyTemples();
  }, [fetchMyTemples]);

  const openCreateTemple = () => {
    setEditingTemple(null);
    setTempleForm(emptyTempleForm);
    setImageFile(null);
    setTempleError('');
    setTempleModalOpen(true);
  };

  const openEditTemple = (temple) => {
    setEditingTemple(temple);
    setTempleForm({
      name: temple.name || '',
      deity: temple.deity || '',
      location: temple.location || '',
      city: temple.city || '',
      state: temple.state || '',
      timings: temple.timings || '05:00 AM - 09:00 PM',
      contactPhone: temple.contactPhone || '',
      contactEmail: temple.contactEmail || '',
      description: temple.description || '',
      imageUrl: temple.image || '',
      isActive: temple.isActive !== false
    });
    setImageFile(null);
    setTempleError('');
    setTempleModalOpen(true);
  };

  const handleSaveTemple = async (e) => {
    e.preventDefault();
    setSavingTemple(true);
    setTempleError('');
    try {
      const formData = new FormData();
      Object.entries(templeForm).forEach(([key, val]) => {
        formData.append(key, val);
      });
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' }
      };

      if (editingTemple) {
        await api.put(`/temples/${editingTemple._id}`, formData, config);
      } else {
        await api.post('/temples', formData, config);
      }

      setTempleModalOpen(false);
      fetchMyTemples();
    } catch (err) {
      setTempleError(err.response?.data?.message || 'Failed to save temple');
    } finally {
      setSavingTemple(false);
    }
  };

  const handleDeleteTemple = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/temples/${deleteTarget._id}`);
      setDeleteTarget(null);
      fetchMyTemples();
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const openDarshanManager = async (temple) => {
    setDarshanModalTemple(temple);
    setEditingDarshan(null);
    setDarshanForm(emptyDarshanForm);
    setDarshanError('');
    try {
      const { data } = await api.get(`/darshans/temple/${temple._id}`, {
        params: { includeInactive: 'true' }
      });
      setDarshanList(data.data || []);
    } catch (err) {
      setDarshanList(temple.darshans || []);
    }
  };

  const handleSaveDarshan = async (e) => {
    e.preventDefault();
    if (!darshanModalTemple) return;
    setSavingDarshan(true);
    setDarshanError('');
    try {
      if (editingDarshan) {
        await api.put(`/darshans/${editingDarshan._id}`, darshanForm);
      } else {
        await api.post('/darshans', {
          ...darshanForm,
          temple: darshanModalTemple._id
        });
      }
      const { data } = await api.get(`/darshans/temple/${darshanModalTemple._id}`, {
        params: { includeInactive: 'true' }
      });
      setDarshanList(data.data || []);
      setEditingDarshan(null);
      setDarshanForm(emptyDarshanForm);
      fetchMyTemples();
    } catch (err) {
      setDarshanError(err.response?.data?.message || 'Failed to save darshan service');
    } finally {
      setSavingDarshan(false);
    }
  };

  const handleDeleteDarshan = async (serviceId) => {
    try {
      await api.delete(`/darshans/${serviceId}`);
      setDarshanList((prev) => prev.filter((item) => item._id !== serviceId));
      fetchMyTemples();
    } catch (err) {
      setDarshanError(err.response?.data?.message || 'Failed to delete darshan service');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
              Manage Temples & Darshan Services
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Create temple profiles, upload images, and configure Normal, VIP, and special darshan ticket pricing.
            </p>
          </div>
          <Button onClick={openCreateTemple} className="flex items-center space-x-2">
            <Plus size={16} />
            <span>Add New Temple</span>
          </Button>
        </div>

        {loading ? (
          <div className="py-16">
            <Loader size="lg" />
          </div>
        ) : temples.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title="No Temples Created Yet"
            description="Create your first temple profile and add Normal or VIP Darshan categories for devotees to book."
            actionText="Create Temple"
            onAction={openCreateTemple}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {temples.map((temple) => (
              <Card key={temple._id} className="border border-slate-800 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <img
                      src={getImageUrl(temple.image)}
                      alt={temple.name}
                      className="h-24 w-28 rounded-xl object-cover bg-slate-800 shrink-0"
                    />
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={temple.isActive ? 'success' : 'danger'}>
                          {temple.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="primary">
                          {temple.darshanCount || 0} Services
                        </Badge>
                      </div>
                      <h3 className="text-lg font-bold text-slate-100 truncate">
                        {temple.name}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center space-x-1 truncate">
                        <MapPin size={12} className="text-indigo-400 shrink-0" />
                        <span>{temple.city}, {temple.state}</span>
                      </p>
                      <p className="text-xs text-slate-400 flex items-center space-x-1">
                        <Clock size={12} className="text-amber-400 shrink-0" />
                        <span>{temple.timings}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500 block">Active Bookings</span>
                      <span className="text-base font-bold text-slate-100">
                        {temple.bookingCount || 0}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Revenue</span>
                      <span className="text-base font-bold text-emerald-400">
                        ₹{temple.totalRevenue || 0}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openDarshanManager(temple)}
                    className="flex items-center space-x-1.5"
                  >
                    <Sparkles size={14} />
                    <span>Configure Darshans</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEditTemple(temple)}
                    className="flex items-center space-x-1.5"
                  >
                    <Edit3 size={14} />
                    <span>Edit Profile</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setDeleteTarget(temple)}
                    className="flex items-center space-x-1.5 ml-auto"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Temple Modal */}
      <Modal
        isOpen={templeModalOpen}
        onClose={() => setTempleModalOpen(false)}
        title={editingTemple ? 'Update Temple Profile' : 'Create New Temple'}
        size="lg"
      >
        <form onSubmit={handleSaveTemple} className="space-y-4">
          {templeError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">
              {templeError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Temple Name"
              value={templeForm.name}
              onChange={(e) => setTempleForm({ ...templeForm, name: e.target.value })}
              placeholder="Sri Venkateswara Swamy Temple"
              required
            />
            <Input
              label="Primary Deity"
              value={templeForm.deity}
              onChange={(e) => setTempleForm({ ...templeForm, deity: e.target.value })}
              placeholder="Lord Venkateswara"
            />
          </div>

          <Input
            label="Street / Area Location"
            value={templeForm.location}
            onChange={(e) => setTempleForm({ ...templeForm, location: e.target.value })}
            placeholder="Tirumala Hills"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City"
              value={templeForm.city}
              onChange={(e) => setTempleForm({ ...templeForm, city: e.target.value })}
              placeholder="Tirupati"
              required
            />
            <Input
              label="State"
              value={templeForm.state}
              onChange={(e) => setTempleForm({ ...templeForm, state: e.target.value })}
              placeholder="Andhra Pradesh"
              required
            />
            <Input
              label="Daily Timings"
              value={templeForm.timings}
              onChange={(e) => setTempleForm({ ...templeForm, timings: e.target.value })}
              placeholder="05:00 AM - 09:00 PM"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Phone"
              value={templeForm.contactPhone}
              onChange={(e) => setTempleForm({ ...templeForm, contactPhone: e.target.value })}
              placeholder="+91 877 2277777"
            />
            <Input
              label="Contact Email"
              type="email"
              value={templeForm.contactEmail}
              onChange={(e) => setTempleForm({ ...templeForm, contactEmail: e.target.value })}
              placeholder="info@temple.org"
            />
          </div>

          <Textarea
            label="Temple Description"
            rows={3}
            value={templeForm.description}
            onChange={(e) => setTempleForm({ ...templeForm, description: e.target.value })}
            placeholder="Describe the temple heritage, darshan guidelines, and facilities..."
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Upload Temple Image
              </label>
              <label className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 hover:border-indigo-500 cursor-pointer text-sm text-slate-300">
                <Upload size={16} className="text-indigo-400" />
                <span className="truncate">
                  {imageFile ? imageFile.name : 'Choose JPG / PNG / WEBP'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <Select
              label="Temple Status"
              value={templeForm.isActive ? 'true' : 'false'}
              onChange={(e) =>
                setTempleForm({ ...templeForm, isActive: e.target.value === 'true' })
              }
              options={[
                { value: 'true', label: 'Active (Visible to Devotees)' },
                { value: 'false', label: 'Inactive (Hidden)' }
              ]}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" onClick={() => setTempleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingTemple}>
              {savingTemple ? 'Saving...' : editingTemple ? 'Update Temple' : 'Create Temple'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Configure Darshan Services Modal */}
      <Modal
        isOpen={Boolean(darshanModalTemple)}
        onClose={() => setDarshanModalTemple(null)}
        title={`Darshan Services — ${darshanModalTemple?.name || ''}`}
        size="xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Configured Categories ({darshanList.length})
            </h4>
            {darshanList.length === 0 ? (
              <p className="text-sm text-slate-400 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                No darshan services added yet. Add Normal Darshan or VIP Darshan on the right.
              </p>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {darshanList.map((d) => (
                  <div
                    key={d._id}
                    className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={d.category === 'VIP Darshan' ? 'warning' : 'info'}>
                          {d.category}
                        </Badge>
                        {!d.isActive && <Badge variant="danger">Inactive</Badge>}
                      </div>
                      <h5 className="font-bold text-slate-100">{d.title}</h5>
                      <p className="text-xs text-slate-400">
                        {d.slotTiming} &bull; Capacity: {d.capacityPerDay}/day
                      </p>
                      <p className="text-sm font-bold text-emerald-400">
                        {d.price === 0 ? 'Free' : `₹${d.price}`}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingDarshan(d);
                          setDarshanForm({
                            category: d.category,
                            title: d.title,
                            description: d.description || '',
                            price: d.price,
                            slotTiming: d.slotTiming,
                            capacityPerDay: d.capacityPerDay,
                            isActive: d.isActive
                          });
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeleteDarshan(d._id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            <h4 className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-3">
              {editingDarshan ? 'Edit Darshan Service' : 'Add Darshan Service'}
            </h4>
            <form onSubmit={handleSaveDarshan} className="space-y-3">
              {darshanError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">
                  {darshanError}
                </div>
              )}

              <Select
                label="Category"
                value={darshanForm.category}
                onChange={(e) => setDarshanForm({ ...darshanForm, category: e.target.value })}
                options={[
                  { value: 'Normal Darshan', label: 'Normal Darshan' },
                  { value: 'VIP Darshan', label: 'VIP Darshan' },
                  { value: 'Special Pooja', label: 'Special Pooja' },
                  { value: 'Abhishekam', label: 'Abhishekam' }
                ]}
                required
              />

              <Input
                label="Service Title"
                value={darshanForm.title}
                onChange={(e) => setDarshanForm({ ...darshanForm, title: e.target.value })}
                placeholder="Morning VIP Break Darshan"
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Ticket Price (₹)"
                  type="number"
                  min={0}
                  value={darshanForm.price}
                  onChange={(e) => setDarshanForm({ ...darshanForm, price: e.target.value })}
                  required
                />
                <Input
                  label="Daily Capacity"
                  type="number"
                  min={1}
                  value={darshanForm.capacityPerDay}
                  onChange={(e) =>
                    setDarshanForm({ ...darshanForm, capacityPerDay: e.target.value })
                  }
                  required
                />
              </div>

              <Input
                label="Slot Timing"
                value={darshanForm.slotTiming}
                onChange={(e) => setDarshanForm({ ...darshanForm, slotTiming: e.target.value })}
                placeholder="06:00 AM - 08:00 AM"
                required
              />

              <Textarea
                label="Description"
                rows={2}
                value={darshanForm.description}
                onChange={(e) =>
                  setDarshanForm({ ...darshanForm, description: e.target.value })
                }
                placeholder="Includes laddu prasadam and priority entry..."
              />

              <div className="flex justify-end space-x-2 pt-2">
                {editingDarshan && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingDarshan(null);
                      setDarshanForm(emptyDarshanForm);
                    }}
                  >
                    Reset
                  </Button>
                )}
                <Button type="submit" size="sm" disabled={savingDarshan}>
                  {savingDarshan
                    ? 'Saving...'
                    : editingDarshan
                    ? 'Update Service'
                    : 'Add Service'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Temple Profile?"
        message={`Delete "${deleteTarget?.name}" and all its darshan services? This action cannot be undone.`}
        confirmText="Delete Temple"
        onConfirm={handleDeleteTemple}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default OrganizerTemples;
