import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Loader from '../components/Loader';
import {
  Landmark,
  Ticket,
  Users,
  IndianRupee,
  ArrowRight,
  CalendarCheck,
  ShieldCheck
} from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'text-indigo-400' }) => (
  <Card className="border border-slate-800">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
        <p className="text-2xl font-extrabold text-slate-100 mt-1">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl bg-slate-800/80 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </Card>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [adminStats, setAdminStats] = useState(null);
  const [organizerStats, setOrganizerStats] = useState(null);
  const [myTemplesCount, setMyTemplesCount] = useState(0);
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        if (user?.role === 'admin') {
          const { data } = await api.get('/admin/stats');
          setAdminStats(data.data);
        } else if (user?.role === 'organizer') {
          const [templesRes, bookingsRes] = await Promise.all([
            api.get('/temples/my'),
            api.get('/bookings/organizer', { params: { limit: 5 } })
          ]);
          setMyTemplesCount(templesRes.data.data?.length || 0);
          setOrganizerStats(bookingsRes.data.stats || null);
          setRecentBookings(bookingsRes.data.data || []);
        } else {
          const { data } = await api.get('/bookings/my', { params: { limit: 5 } });
          setRecentBookings(data.data || []);
        }
      } catch (err) {
        console.error('Dashboard fetch error', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadDashboardData();
    }
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
              Namaste, {user?.name}!
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {user?.role === 'admin'
                ? 'Administrator Control Center — Monitor registered users, organizers, temples, and bookings.'
                : user?.role === 'organizer'
                ? 'Temple Organizer Workspace — Manage temple profiles, darshan pricing, and devotee reservations.'
                : 'Devotee Portal — Explore temples, reserve Normal or VIP Darshan passes, and download QR confirmations.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/temples">
              <Button variant="outline" size="sm">Browse Temples</Button>
            </Link>
            {user?.role === 'organizer' && (
              <Link to="/organizer/temples">
                <Button size="sm">Manage My Temples</Button>
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin/users">
                <Button size="sm">Manage Users</Button>
              </Link>
            )}
            {user?.role === 'devotee' && (
              <Link to="/bookings">
                <Button size="sm">My QR Passes</Button>
              </Link>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-16">
            <Loader size="lg" />
          </div>
        ) : (
          <>
            {/* ADMIN VIEW */}
            {user?.role === 'admin' && adminStats && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Registered Devotees"
                    value={adminStats.users?.devotee?.total || 0}
                    subtitle={`${adminStats.users?.devotee?.active || 0} active`}
                    icon={Users}
                    color="text-indigo-400"
                  />
                  <StatCard
                    title="Temple Organizers"
                    value={adminStats.users?.organizer?.total || 0}
                    subtitle={`${adminStats.users?.organizer?.active || 0} active`}
                    icon={ShieldCheck}
                    color="text-amber-400"
                  />
                  <StatCard
                    title="Listed Temples"
                    value={adminStats.temples?.totalTemples || 0}
                    subtitle={`${adminStats.temples?.activeTemples || 0} active`}
                    icon={Landmark}
                    color="text-sky-400"
                  />
                  <StatCard
                    title="Platform Revenue"
                    value={`₹${adminStats.bookings?.totalRevenue || 0}`}
                    subtitle={`${adminStats.bookings?.totalTicketsSold || 0} tickets booked`}
                    icon={IndianRupee}
                    color="text-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card title="Revenue by Darshan Category" subtitle="MongoDB Aggregation Breakdown">
                    {adminStats.revenueByCategory?.length > 0 ? (
                      <div className="space-y-3">
                        {adminStats.revenueByCategory.map((cat) => (
                          <div
                            key={cat._id}
                            className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-100">{cat._id}</p>
                              <p className="text-xs text-slate-400">
                                {cat.bookings} bookings &bull; {cat.tickets} tickets
                              </p>
                            </div>
                            <span className="text-base font-extrabold text-emerald-400">
                              ₹{cat.revenue}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">No bookings recorded yet.</p>
                    )}
                  </Card>

                  <Card title="Top Temples by Revenue" subtitle="Highest performing temples">
                    {adminStats.topTemples?.length > 0 ? (
                      <div className="space-y-3">
                        {adminStats.topTemples.map((t) => (
                          <div
                            key={t._id}
                            className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800"
                          >
                            <div>
                              <p className="text-sm font-bold text-slate-100">{t.name || 'Temple'}</p>
                              <p className="text-xs text-slate-400">
                                {t.city} &bull; {t.bookings} bookings
                              </p>
                            </div>
                            <span className="text-base font-extrabold text-amber-300">
                              ₹{t.revenue}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">No temple booking data yet.</p>
                    )}
                  </Card>
                </div>
              </div>
            )}

            {/* ORGANIZER VIEW */}
            {user?.role === 'organizer' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    title="Managed Temples"
                    value={myTemplesCount}
                    subtitle="Active & draft profiles"
                    icon={Landmark}
                    color="text-amber-400"
                  />
                  <StatCard
                    title="Total Reservations"
                    value={organizerStats?.totalBookings || 0}
                    subtitle={`${organizerStats?.confirmedCount || 0} confirmed`}
                    icon={CalendarCheck}
                    color="text-indigo-400"
                  />
                  <StatCard
                    title="Tickets Issued"
                    value={organizerStats?.totalTickets || 0}
                    subtitle={`${organizerStats?.checkedInCount || 0} checked-in`}
                    icon={Ticket}
                    color="text-sky-400"
                  />
                  <StatCard
                    title="Temple Revenue"
                    value={`₹${organizerStats?.totalRevenue || 0}`}
                    subtitle="Across all services"
                    icon={IndianRupee}
                    color="text-emerald-400"
                  />
                </div>

                <Card
                  title="Recent Devotee Reservations"
                  subtitle="Latest bookings across your temples"
                  footer={
                    <Link
                      to="/organizer/bookings"
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center space-x-1"
                    >
                      <span>Open Full Booking Monitor</span>
                      <ArrowRight size={14} />
                    </Link>
                  }
                >
                  {recentBookings.length === 0 ? (
                    <p className="text-sm text-slate-400">No bookings received yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {recentBookings.map((b) => (
                        <div
                          key={b._id}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-lg bg-slate-900/60 border border-slate-800"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-amber-300">
                                {b.bookingCode}
                              </span>
                              <Badge variant={b.status === 'Cancelled' ? 'danger' : 'success'}>
                                {b.status}
                              </Badge>
                            </div>
                            <p className="text-sm font-semibold text-slate-100 mt-1">
                              {b.devoteeName} &bull; {b.temple?.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {b.darshanCategory} &bull; {new Date(b.visitDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-emerald-400">
                            ₹{b.totalAmount} ({b.ticketQuantity} tickets)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* DEVOTEE VIEW */}
            {user?.role === 'devotee' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <StatCard
                    title="Recent Reservations"
                    value={recentBookings.length}
                    subtitle="Latest darshan passes"
                    icon={Ticket}
                    color="text-indigo-400"
                  />
                  <StatCard
                    title="Confirmed Passes"
                    value={recentBookings.filter((b) => b.status === 'Confirmed').length}
                    subtitle="Ready for temple visit"
                    icon={CalendarCheck}
                    color="text-emerald-400"
                  />
                  <Card className="border border-amber-500/20 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Plan Your Next Pilgrimage
                      </p>
                      <p className="text-sm text-slate-300 mt-1">
                        Browse Normal & VIP Darshan slots across temples.
                      </p>
                    </div>
                    <Link to="/temples" className="mt-3">
                      <Button size="sm" className="w-full">
                        Explore Temple Directory
                      </Button>
                    </Link>
                  </Card>
                </div>

                <Card
                  title="Recent Darshan Bookings"
                  subtitle="Quick overview of your latest reservations"
                  footer={
                    <Link
                      to="/bookings"
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center space-x-1"
                    >
                      <span>View All Bookings & Download QR PDFs</span>
                      <ArrowRight size={14} />
                    </Link>
                  }
                >
                  {recentBookings.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      You have no bookings yet. Visit the Temple Directory to book your first darshan.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentBookings.map((b) => (
                        <div
                          key={b._id}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-3 rounded-lg bg-slate-900/60 border border-slate-800"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-amber-300">
                                {b.bookingCode}
                              </span>
                              <Badge variant={b.status === 'Cancelled' ? 'danger' : 'success'}>
                                {b.status}
                              </Badge>
                            </div>
                            <p className="text-sm font-bold text-slate-100 mt-1">
                              {b.temple?.name} — {b.darshanCategory}
                            </p>
                            <p className="text-xs text-slate-400">
                              {new Date(b.visitDate).toLocaleDateString()} &bull; {b.slotTiming}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-emerald-400">
                            ₹{b.totalAmount}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
