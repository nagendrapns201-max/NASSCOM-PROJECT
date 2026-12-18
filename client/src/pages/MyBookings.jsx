import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { generateQrDataUrl, downloadBookingPdf } from '../utils/bookingUtils';
import { QrCode, Download, XCircle, Calendar, Ticket, MapPin } from 'lucide-react';

const statusBadgeVariant = {
  Confirmed: 'success',
  'Checked-In': 'primary',
  Cancelled: 'danger'
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [qrModalBooking, setQrModalBooking] = useState(null);
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my', {
        params: { search, status, page, limit: 8 }
      });
      setBookings(data.data || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) {
      console.error('Failed to load bookings', err);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const openQrModal = async (booking) => {
    const qrUrl = await generateQrDataUrl(booking.qrData || booking.bookingCode);
    setQrImageUrl(qrUrl);
    setQrModalBooking(booking);
  };

  const handleCancelBooking = async () => {
    if (!cancelTarget) return;
    try {
      await api.patch(`/bookings/${cancelTarget._id}/status`, {
        status: 'Cancelled'
      });
      setCancelTarget(null);
      fetchBookings();
    } catch (err) {
      console.error('Cancel failed', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
              My Darshan Bookings
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              View your reservation records, inspect QR entry passes, and download PDF confirmations.
            </p>
          </div>
          <Link to="/temples">
            <Button size="sm">Book New Darshan</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by booking code, devotee name, or category..."
            />
          </div>
          <Select
            name="status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            placeholder="All Statuses"
            options={[
              { value: 'Confirmed', label: 'Confirmed' },
              { value: 'Checked-In', label: 'Checked-In' },
              { value: 'Cancelled', label: 'Cancelled' }
            ]}
          />
        </div>

        {loading ? (
          <div className="py-16">
            <Loader size="lg" />
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="No Bookings Found"
            description="You have not made any darshan reservations matching these filters yet."
            actionText="Explore Temples"
            onAction={() => (window.location.href = '/temples')}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4">
              {bookings.map((booking) => (
                <Card key={booking._id} className="border border-slate-800">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-slate-800 text-amber-300 border border-slate-700">
                          {booking.bookingCode}
                        </span>
                        <Badge variant={statusBadgeVariant[booking.status] || 'info'}>
                          {booking.status}
                        </Badge>
                        <Badge variant="primary">{booking.darshanCategory}</Badge>
                      </div>

                      <h3 className="text-lg font-bold text-slate-100">
                        {booking.temple?.name || 'Temple'} — {booking.darshanTitle}
                      </h3>

                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-400">
                        <span className="flex items-center space-x-1.5">
                          <MapPin size={13} className="text-indigo-400" />
                          <span>
                            {booking.temple?.city}, {booking.temple?.state}
                          </span>
                        </span>
                        <span className="flex items-center space-x-1.5">
                          <Calendar size={13} className="text-amber-400" />
                          <span>
                            {new Date(booking.visitDate).toLocaleDateString()} &bull; {booking.slotTiming}
                          </span>
                        </span>
                        <span>
                          Devotee: <strong className="text-slate-200">{booking.devoteeName}</strong>
                        </span>
                        <span>
                          Tickets: <strong className="text-slate-200">{booking.ticketQuantity}</strong>
                        </span>
                        <span>
                          Total: <strong className="text-emerald-400">₹{booking.totalAmount}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openQrModal(booking)}
                        className="flex items-center space-x-1.5"
                      >
                        <QrCode size={15} />
                        <span>View QR</span>
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => downloadBookingPdf(booking)}
                        className="flex items-center space-x-1.5"
                      >
                        <Download size={15} />
                        <span>PDF Pass</span>
                      </Button>
                      {booking.status === 'Confirmed' && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setCancelTarget(booking)}
                          className="flex items-center space-x-1.5"
                        >
                          <XCircle size={15} />
                          <span>Cancel</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {/* QR Pass Modal */}
      <Modal
        isOpen={Boolean(qrModalBooking)}
        onClose={() => setQrModalBooking(null)}
        title={`Darshan E-Pass (${qrModalBooking?.bookingCode || ''})`}
        size="sm"
        footer={
          qrModalBooking && (
            <Button
              variant="success"
              onClick={() => downloadBookingPdf(qrModalBooking)}
              className="flex items-center space-x-2"
            >
              <Download size={15} />
              <span>Download PDF Confirmation</span>
            </Button>
          )
        }
      >
        {qrModalBooking && (
          <div className="text-center space-y-4">
            <div className="bg-white p-4 rounded-xl inline-block shadow-md">
              <img src={qrImageUrl} alt="QR Pass" className="w-48 h-48 mx-auto" />
              <p className="text-xs font-bold text-slate-800 mt-1">
                {qrModalBooking.bookingCode}
              </p>
            </div>
            <div className="text-left text-xs space-y-1.5 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <p className="text-slate-300">
                <span className="text-slate-500">Temple:</span> {qrModalBooking.temple?.name}
              </p>
              <p className="text-slate-300">
                <span className="text-slate-500">Category:</span> {qrModalBooking.darshanCategory}
              </p>
              <p className="text-slate-300">
                <span className="text-slate-500">Devotee:</span> {qrModalBooking.devoteeName}
              </p>
              <p className="text-slate-300">
                <span className="text-slate-500">Date & Slot:</span>{' '}
                {new Date(qrModalBooking.visitDate).toLocaleDateString()} ({qrModalBooking.slotTiming})
              </p>
              <p className="text-slate-300">
                <span className="text-slate-500">Tickets:</span> {qrModalBooking.ticketQuantity} &bull; Total: ₹{qrModalBooking.totalAmount}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Darshan Booking?"
        message={`Are you sure you want to cancel booking ${cancelTarget?.bookingCode} for ${cancelTarget?.temple?.name}?`}
        confirmText="Yes, Cancel Booking"
        onConfirm={handleCancelBooking}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
};

export default MyBookings;
