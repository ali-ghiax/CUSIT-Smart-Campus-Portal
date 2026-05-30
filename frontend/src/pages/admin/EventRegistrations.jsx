import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import { eventService } from '../../services/eventService';
import { formatDate, formatDateTime, formatTime } from '../../utils/formatters';

const EventRegistrations = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([eventService.byId(id), eventService.registrations(id)]).then(([eventResponse, registrationResponse]) => {
      setEvent(eventResponse.data.event);
      setRegistrations(registrationResponse.data.registrations);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">Event registrations</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">{event.title}</h1>
          <p className="mt-2 text-sm text-slate-500">{event.venue} - {formatDate(event.event_date)} - {formatTime(event.start_time)} to {formatTime(event.end_time)}</p>
        </div>
        <Link to="/admin/events" className="btn-secondary">Back to events</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm font-bold text-slate-500">Registered</p>
          <p className="mt-2 text-3xl font-black text-slate-950">{event.registered_seats}</p>
        </div>
        <div className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm font-bold text-slate-500">Total seats</p>
          <p className="mt-2 text-3xl font-black text-slate-950">{event.total_seats}</p>
        </div>
        <div className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <p className="text-sm font-bold text-slate-500">Available</p>
          <p className="mt-2 text-3xl font-black text-slate-950">{event.available_seats}</p>
        </div>
      </div>

      <DataTable
        rows={registrations}
        emptyTitle="No students registered yet"
        columns={[
          { key: 'name', header: 'Student', render: (row) => <div><p className="font-bold text-slate-900">{row.name}</p><p className="text-xs text-slate-500">{row.registration_no}</p></div> },
          { key: 'department', header: 'Department' },
          { key: 'semester', header: 'Semester' },
          { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
          { key: 'registered_at', header: 'Registered At', render: (row) => formatDateTime(row.registered_at) },
        ]}
      />
    </div>
  );
};

export default EventRegistrations;
