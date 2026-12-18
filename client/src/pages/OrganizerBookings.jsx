import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import { CheckCircle2, XCircle, Ticket, IndianRupee, Users } from 'lucide-react';

const statusBadgeVariant = {
  Confirmed: 'success',
  'Checked-In': 'primary',
  Cancelled: 'danger'
};

const OrganizerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [temples, setTemples] = useState([]);

  const [templeId, setTempleId] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/temples/my')
      .then(({ data }) => setTemples(data.data || []))
      .catch(() => {});
  }, []);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/organizer', {
        params: { templeId, status, search, page, limit: 10 }
      });
      setBookings(data.data || []);
      setStats(data.stats || null);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch organizer bookings', err);
    } finally {
      setLoading(false);
    }
  }, [templeId, status, search, page]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = async (bookingId, nextStatus) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: nextStatus });
      fetchBookings();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            Temple Booking Monitor
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor devotee reservations, verify darshan passes, and track revenue by darshan category.
          </p>
        </div>

        {/* Summary KPI Cards */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total Bookings
                  </p>
                  <p className="text-2xl font-extrabold text-slate-100 mt-1">
                    {stats.totalBookings || 0}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {stats.confirmedCount || 0} Confirmed &bull; {stats.checkedInCount || 0} Checked-In
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <Ticket size={22} />
                </div>
              </div>
            </Card>

            <Card className="border border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pilgrim Tickets
                  </p>
                  <p className="text-2xl font-extrabold text-amber-300 mt-1">
                    {stats.totalTickets || 0}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Active non-cancelled pilgrims
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
                  <Users size={22} />
                </div>
              </div>
            </Card>

            <Card className="border border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total Revenue
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                    ₹{stats.totalRevenue || 0}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Aggregated across selected temples
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <IndianRupee size={22} />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search booking code, devotee name, or phone..."
            />
          </div>
          <Select
            name="templeId"
            value={templeId}
            onChange={(e) => {
              setTempleId(e.target.value);
              setPage(1);
            }}
            placeholder="All Managed Temples"
            options={temples.map((t) => ({ value: t._id, label: t.name }))}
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
        ) : (
          <>
            <Table
              headers={[
                'Code',
                'Devotee',
                'Temple & Darshan',
                'Visit Date',
                'Qty / Amount',
                'Status',
                'Actions'
              ]}
              data={bookings}
              emptyMessage="No devotee bookings found for the current filters."
              renderRow={(b) => (
                <tr key={b._id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-xs font-mono font-bold text-amber-300">
                    {b.bookingCode}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="font-semibold text-slate-100">{b.devoteeName}</div>
                    <div className="text-xs text-slate-400">{b.devoteePhone}</div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="font-medium text-slate-200">{b.temple?.name}</div>
                    <div className="text-xs text-indigo-400">
                      {b.darshanCategory} &bull; {b.slotTiming}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-300">
                    {new Date(b.visitDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="text-slate-200">{b.ticketQuantity} Ticket(s)</div>
                    <div className="text-xs font-bold text-emerald-400">₹{b.totalAmount}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={statusBadgeVariant[b.status] || 'info'}>
                      {b.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {b.status === 'Confirmed' && (
                        <>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleStatusChange(b._id, 'Checked-In')}
                            className="flex items-center space-x-1"
                          >
                            <CheckCircle2 size={13} />
                            <span>Check In</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleStatusChange(b._id, 'Cancelled')}
                          >
                            <XCircle size={13} />
                          </Button>
                        </>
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
    </DashboardLayout>
  );
};

export default OrganizerBookings;
