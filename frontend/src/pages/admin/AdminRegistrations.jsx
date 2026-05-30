import { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import FilterDropdown from '../../components/FilterDropdown';
import Loader from '../../components/Loader';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import { eventService } from '../../services/eventService';
import { formatDate, formatDateTime, formatTime } from '../../utils/formatters';

const AdminRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  const loadRegistrations = async () => {
    setLoading(true);
    const { data } = await eventService.allRegistrations({ q, status });
    setRegistrations(data.registrations);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(loadRegistrations, 250);
    return () => clearTimeout(timer);
  }, [q, status]);

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Event registrations</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">All student registrations</h1>
        <p className="mt-2 text-sm text-slate-500">Search every event registration across the campus event system.</p>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput value={q} onChange={setQ} placeholder="Search event, venue, student, or registration no" />
          <FilterDropdown value={status} onChange={setStatus} options={['Registered', 'Cancelled', 'Attended']} placeholder="Status" />
          <button type="button" className="btn-secondary" onClick={() => { setQ(''); setStatus(''); }}>
            Clear
          </button>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          rows={registrations}
          emptyTitle="No registrations found"
          columns={[
            {
              key: 'student',
              header: 'Student',
              render: (row) => (
                <div className="min-w-64">
                  <p className="font-bold text-slate-900">{row.student_name}</p>
                  <p className="text-xs text-slate-500">{row.registration_no}</p>
                </div>
              ),
            },
            {
              key: 'event',
              header: 'Event',
              render: (row) => (
                <div className="min-w-64">
                  <p className="font-bold text-slate-900">{row.event_title}</p>
                  <p className="text-xs text-slate-500">{row.venue} - {formatDate(row.event_date)} at {formatTime(row.start_time)}</p>
                </div>
              ),
            },
            { key: 'department', header: 'Department' },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'registered_at', header: 'Registered At', render: (row) => formatDateTime(row.registered_at) },
          ]}
        />
      )}
    </div>
  );
};

export default AdminRegistrations;
