import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Modal from '../components/Modal';
import Loader from '../components/Loader';
import {
  getImageUrl,
  generateQrDataUrl,
  downloadBookingPdf
} from '../utils/bookingUtils';
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Ticket,
  CheckCircle2,
  Download,
  ArrowLeft,
  Calendar
} from 'lucide-react';

const categoryVariant = {
  'Normal Darshan': 'info',
  'VIP Darshan': 'warning',
  'Special Pooja': 'primary',
  Abhishekam: 'success'
};

const TempleDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [temple, setTemple] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const [bookingForm, setBookingForm] = useState({
    devoteeName: user?.name || '',
    devoteePhone: user?.phone || '',
    devoteeEmail: user?.email || '',
    visitDate: todayStr,
    ticketQuantity: 1,
    notes: ''
  });

  const [bookingError, setBookingError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [qrImageUrl, setQrImageUrl] = useState('');

  useEffect(() => {
    if (user) {
      setBookingForm((prev) => ({
        ...prev,
        devoteeName: prev.devoteeName || user.name || '',
        devoteePhone: prev.devoteePhone || user.phone || '',
        devoteeEmail: prev.devoteeEmail || user.email || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    const loadTemple = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/temples/${id}`);
        setTemple(data.data);
        if (data.data?.darshans?.length > 0) {
          setSelectedService(data.data.darshans[0]);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load temple details');
      } finally {
        setLoading(false);
      }
    };
    loadTemple();
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedService) {
      setBookingError('Please select a darshan category first.');
      return;
    }

    setBookingError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        templeId: temple._id,
        darshanServiceId: selectedService._id,
        devoteeName: bookingForm.devoteeName,
        devoteePhone: bookingForm.devoteePhone,
        devoteeEmail: bookingForm.devoteeEmail,
        visitDate: bookingForm.visitDate,
        ticketQuantity: Number(bookingForm.ticketQuantity),
        notes: bookingForm.notes
      });

      const created = data.data;
      const qrUrl = await generateQrDataUrl(created.qrData);
      setQrImageUrl(qrUrl);
      setConfirmedBooking(created);
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalAmount = selectedService
    ? selectedService.price * (Number(bookingForm.ticketQuantity) || 1)
    : 0;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-20">
          <Loader size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !temple) {
    return (
      <DashboardLayout>
        <Card title="Temple Not Found">
          <p className="text-sm text-slate-400 mb-4">{error || 'Unable to locate temple.'}</p>
          <Link to="/temples">
            <Button variant="outline" size="sm">Back to Directory</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <Link
            to="/temples"
            className="inline-flex items-center space-x-1.5 text-sm text-slate-400 hover:text-amber-300 transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back to Temple Directory</span>
          </Link>
        </div>

        {/* Temple Header Card */}
        <div className="glass rounded-2xl overflow-hidden border border-slate-800 grid grid-cols-1 lg:grid-cols-5">
          <div className="lg:col-span-2 h-64 lg:h-auto bg-slate-800 relative">
            <img
              src={getImageUrl(temple.image)}
              alt={temple.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-3 p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="warning">{temple.city}, {temple.state}</Badge>
              {temple.deity && <Badge variant="primary">{temple.deity}</Badge>}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
              {temple.name}
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              {temple.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
              <div className="flex items-center space-x-2">
                <MapPin size={15} className="text-indigo-400 shrink-0" />
                <span>{temple.location}, {temple.city}, {temple.state}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock size={15} className="text-amber-400 shrink-0" />
                <span>Timings: {temple.timings}</span>
              </div>
              {temple.contactPhone && (
                <div className="flex items-center space-x-2">
                  <Phone size={15} className="text-emerald-400 shrink-0" />
                  <span>{temple.contactPhone}</span>
                </div>
              )}
              {temple.contactEmail && (
                <div className="flex items-center space-x-2">
                  <Mail size={15} className="text-sky-400 shrink-0" />
                  <span>{temple.contactEmail}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Darshan Selection + Online Booking Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Darshan Categories */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-100">
                Available Darshan Categories
              </h2>
              <p className="text-sm text-slate-400">
                Choose Normal Darshan, VIP Darshan, or special temple services below.
              </p>
            </div>

            {!temple.darshans || temple.darshans.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-400">
                  No active darshan categories are currently listed for this temple.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {temple.darshans.map((service) => {
                  const isSelected = selectedService?._id === service._id;
                  return (
                    <div
                      key={service._id}
                      onClick={() => setSelectedService(service)}
                      className={`glass rounded-xl p-5 cursor-pointer transition-all duration-200 border ${
                        isSelected
                          ? 'border-amber-400 bg-indigo-950/30 ring-1 ring-amber-400/40'
                          : 'border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-2">
                            <Badge variant={categoryVariant[service.category] || 'info'}>
                              {service.category}
                            </Badge>
                            <span className="text-xs text-slate-400">
                              Daily Limit: {service.capacityPerDay} tickets
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-100">
                            {service.title}
                          </h3>
                          {service.description && (
                            <p className="text-xs text-slate-400">{service.description}</p>
                          )}
                          <div className="flex items-center space-x-2 text-xs text-amber-300/90 pt-1">
                            <Clock size={13} />
                            <span>Slot: {service.slotTiming}</span>
                          </div>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <div className="text-2xl font-extrabold text-emerald-400">
                            {service.price === 0 ? 'Free' : `₹${service.price}`}
                          </div>
                          <span className="text-xs text-slate-400">per ticket</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Online Booking Form */}
          <div className="lg:col-span-5">
            <Card
              title="Book Darshan Tickets"
              subtitle={
                selectedService
                  ? `Selected: ${selectedService.title}`
                  : 'Select a darshan category to proceed'
              }
            >
              {!user ? (
                <div className="space-y-4 text-center py-4">
                  <p className="text-sm text-slate-300">
                    Please sign in to complete your darshan reservation and generate your QR pass.
                  </p>
                  <div className="flex justify-center space-x-3">
                    <Link to="/login">
                      <Button>Sign In</Button>
                    </Link>
                    <Link to="/register">
                      <Button variant="outline">Register</Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {bookingError && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg">
                      {bookingError}
                    </div>
                  )}

                  <Input
                    label="Devotee Full Name"
                    name="devoteeName"
                    value={bookingForm.devoteeName}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, devoteeName: e.target.value })
                    }
                    placeholder="Enter primary pilgrim name"
                    required
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Phone Number"
                      name="devoteePhone"
                      value={bookingForm.devoteePhone}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, devoteePhone: e.target.value })
                      }
                      placeholder="+91 9876543210"
                      required
                    />
                    <Input
                      label="Email"
                      type="email"
                      name="devoteeEmail"
                      value={bookingForm.devoteeEmail}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, devoteeEmail: e.target.value })
                      }
                      placeholder="email@example.com"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Visit Date"
                      type="date"
                      name="visitDate"
                      min={todayStr}
                      value={bookingForm.visitDate}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, visitDate: e.target.value })
                      }
                      required
                    />
                    <Input
                      label="Ticket Quantity (1-20)"
                      type="number"
                      name="ticketQuantity"
                      min={1}
                      max={20}
                      value={bookingForm.ticketQuantity}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, ticketQuantity: e.target.value })
                      }
                      required
                    />
                  </div>

                  <Textarea
                    label="Special Notes (Optional)"
                    name="notes"
                    rows={2}
                    value={bookingForm.notes}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, notes: e.target.value })
                    }
                    placeholder="Wheelchair assistance, senior citizen, etc."
                  />

                  {/* Live Fare Summary */}
                  <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Category</span>
                      <span className="text-slate-200 font-semibold">
                        {selectedService?.category || '-'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Price × Quantity</span>
                      <span className="text-slate-200">
                        ₹{selectedService?.price || 0} × {bookingForm.ticketQuantity || 1}
                      </span>
                    </div>
                    <div className="border-t border-slate-800 pt-2 flex justify-between items-center">
                      <span className="text-sm font-bold text-slate-200">Total Amount</span>
                      <span className="text-xl font-extrabold text-amber-300">
                        ₹{totalAmount}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full py-2.5 flex items-center justify-center space-x-2"
                    disabled={submitting || !selectedService}
                  >
                    <Ticket size={16} />
                    <span>{submitting ? 'Confirming Booking...' : 'Confirm Darshan Booking'}</span>
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal with QR Code & PDF Download */}
      <Modal
        isOpen={Boolean(confirmedBooking)}
        onClose={() => setConfirmedBooking(null)}
        title="Darshan Booking Confirmed!"
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmedBooking(null);
                navigate('/bookings');
              }}
            >
              View Booking History
            </Button>
            <Button
              variant="success"
              onClick={() => downloadBookingPdf(confirmedBooking)}
              className="flex items-center space-x-2"
            >
              <Download size={16} />
              <span>Download PDF Pass</span>
            </Button>
          </>
        }
      >
        {confirmedBooking && (
          <div className="space-y-5 text-center">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 size={15} />
              <span>Pass Code: {confirmedBooking.bookingCode}</span>
            </div>

            {qrImageUrl && (
              <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl w-fit mx-auto shadow-lg">
                <img src={qrImageUrl} alt="Darshan QR Pass" className="w-44 h-44" />
                <span className="text-[11px] font-bold text-slate-700 mt-1 tracking-wider">
                  {confirmedBooking.bookingCode}
                </span>
              </div>
            )}

            <div className="text-left rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Temple</span>
                <span className="font-semibold text-slate-100">{confirmedBooking.temple?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Darshan</span>
                <span className="font-semibold text-amber-300">
                  {confirmedBooking.darshanCategory}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Devotee</span>
                <span className="text-slate-200">{confirmedBooking.devoteeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Visit Date & Slot</span>
                <span className="text-slate-200 flex items-center space-x-1">
                  <Calendar size={13} className="text-indigo-400" />
                  <span>
                    {new Date(confirmedBooking.visitDate).toLocaleDateString()} ({confirmedBooking.slotTiming})
                  </span>
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-2">
                <span className="text-slate-400">
                  Tickets ({confirmedBooking.ticketQuantity})
                </span>
                <span className="font-bold text-emerald-400">
                  ₹{confirmedBooking.totalAmount}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default TempleDetails;
