import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarPlus, Search } from 'lucide-react';
import Loader from '../../components/Loader';
import ProgressBar from '../../components/ProgressBar';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import { eventService } from '../../services/eventService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime, seatPercentage } from '../../utils/formatters';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const loadEvents = async () => {
    setLoading(true);
    const { data } = await eventService.all({ q });
    setEvents(data.events);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(loadEvents, 250);
    return () => clearTimeout(timer);
  }, [q]);

  const registerEvent = async (eventId) => {
    try {
      await eventService.register(eventId);
      toast.success('Registration successful');
      loadEvents();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Campus events</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Register for upcoming events</h1>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
        <SearchInput value={q} onChange={setQ} placeholder="Search events or venues" />
      </section>

      {loading ? (
        <Loader />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => {
            const full = event.status === 'Full' || event.available_seats <= 0;
            const registered = Boolean(event.my_registration_status);
            return (
              <article key={event.id} className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-black text-slate-950">{event.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{event.venue}</p>
                  </div>
                  <StatusBadge status={registered ? event.my_registration_status : event.status} />
                </div>
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">{event.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs font-bold text-slate-400">Date</p>
                    <p className="font-bold text-slate-900">{formatDate(event.event_date)}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs font-bold text-slate-400">Time</p>
                    <p className="font-bold text-slate-900">{formatTime(event.start_time)} - {formatTime(event.end_time)}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <ProgressBar label={`${event.registered_seats}/${event.total_seats} seats filled`} value={seatPercentage(event.registered_seats, event.total_seats)} />
                </div>
                <button type="button" className="btn-primary mt-5 w-full" disabled={registered || full || event.status !== 'Open'} onClick={() => registerEvent(event.id)}>
                  {registered ? 'Already registered' : full ? 'Event full' : 'Register'} <CalendarPlus size={18} />
                </button>
              </article>
            );
          })}
          {!events.length ? (
            <div className="rounded-card border border-dashed border-slate-300 bg-white p-8 text-center shadow-soft lg:col-span-2 xl:col-span-3">
              <Search className="mx-auto text-slate-400" />
              <p className="mt-3 font-bold text-slate-900">No events found</p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default Events;
