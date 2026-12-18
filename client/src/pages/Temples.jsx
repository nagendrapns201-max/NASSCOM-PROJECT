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
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { getImageUrl } from '../utils/bookingUtils';
import { MapPin, Clock, Sparkles, ArrowRight, Landmark } from 'lucide-react';

const Temples = () => {
  const [temples, setTemples] = useState([]);
  const [cities, setCities] = useState([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTemples = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/temples', {
        params: { search, city, page, limit: 9 }
      });
      setTemples(data.data || []);
      setCities(data.meta?.cities || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load temples');
    } finally {
      setLoading(false);
    }
  }, [search, city, page]);

  useEffect(() => {
    fetchTemples();
  }, [fetchTemples]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Hero Banner */}
        <div className="glass rounded-2xl p-6 sm:p-8 border border-amber-500/20 bg-gradient-to-br from-slate-900/90 via-indigo-950/40 to-slate-900/90">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-semibold">
                <Sparkles size={14} />
                <span>Centralized Temple Directory</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
                Discover Sacred Temples & Book Darshan
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Explore temple details, darshan categories including Normal & VIP Darshan, reserve tickets online, and download instant QR confirmation passes.
              </p>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <SearchBar
              value={search}
              onChange={handleSearchChange}
              placeholder="Search temples by name, deity, city, or state..."
            />
          </div>
          <Select
            name="city"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            placeholder="All Cities"
            options={cities.map((c) => ({ value: c, label: c }))}
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16">
            <Loader size="lg" />
          </div>
        ) : temples.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title="No Temples Found"
            description="No temples matched your search or city filter. Try clearing filters to explore all temples."
            actionText="Reset Filters"
            onAction={() => {
              setSearch('');
              setCity('');
              setPage(1);
            }}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {temples.map((temple) => (
                <Card
                  key={temple._id}
                  className="flex flex-col justify-between p-0 overflow-hidden group border border-slate-800 hover:border-amber-500/30"
                >
                  <div className="-m-6 mb-4">
                    <div className="relative h-48 w-full overflow-hidden bg-slate-800">
                      <img
                        src={getImageUrl(temple.image)}
                        alt={temple.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                        <Badge variant="warning">
                          {temple.darshanCount || 0} Darshan Options
                        </Badge>
                        {temple.startingPrice !== null && temple.startingPrice !== undefined && (
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-950/80 text-emerald-400 border border-emerald-500/30">
                            {temple.startingPrice === 0
                              ? 'Free / Paid'
                              : `From ₹${temple.startingPrice}`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-slate-100 line-clamp-1">
                        {temple.name}
                      </h3>
                      {temple.deity && (
                        <p className="text-xs font-semibold text-amber-300/90">
                          {temple.deity}
                        </p>
                      )}
                      <div className="flex items-start space-x-2 text-xs text-slate-400">
                        <MapPin size={14} className="mt-0.5 shrink-0 text-indigo-400" />
                        <span className="line-clamp-1">
                          {temple.location}, {temple.city}, {temple.state}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-slate-400">
                        <Clock size={14} className="shrink-0 text-amber-400" />
                        <span>{temple.timings}</span>
                      </div>
                      <p className="text-sm text-slate-400 line-clamp-2 pt-1 leading-relaxed">
                        {temple.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                      <Link to={`/temples/${temple._id}`} className="w-full">
                        <Button className="w-full flex items-center justify-center space-x-2">
                          <span>View & Book Darshan</span>
                          <ArrowRight size={15} />
                        </Button>
                      </Link>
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
    </DashboardLayout>
  );
};

export default Temples;
