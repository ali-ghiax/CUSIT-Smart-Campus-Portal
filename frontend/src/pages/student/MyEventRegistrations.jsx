import { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import { eventService } from '../../services/eventService';
import { formatDate, formatDateTime, formatTime } from '../../utils/formatters';

const MyEventRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventService.myRegistrations().then(({ data }) => {
      setRegistrations(data.registrations);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Event history</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">My event registrations</h1>
      </div>
      {loading ? <Loader /> : (
        <DataTable
          rows={registrations}
          emptyTitle="No event registrations"
          columns={[
            { key: 'title', header: 'Event', render: (row) => <div className="min-w-64"><p className="font-bold text-slate-900">{row.title}</p><p className="text-xs text-slate-500">{row.venue}</p></div> },
            { key: 'event_date', header: 'Date', render: (row) => `${formatDate(row.event_date)} - ${formatTime(row.start_time)}` },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'registered_at', header: 'Registered At', render: (row) => formatDateTime(row.registered_at) },
          ]}
        />
      )}
    </div>
  );
};

export default MyEventRegistrations;
