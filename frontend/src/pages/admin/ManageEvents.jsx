import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Edit, Plus, Trash2, Users } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import FilterDropdown from '../../components/FilterDropdown';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import ProgressBar from '../../components/ProgressBar';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import TextArea from '../../components/TextArea';
import { eventService } from '../../services/eventService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatTime, seatPercentage } from '../../utils/formatters';

const emptyEvent = {
  title: '',
  description: '',
  venue: '',
  event_date: '',
  start_time: '10:00',
  end_time: '12:00',
  total_seats: 50,
  status: 'Open',
};

const ManageEvents = () => {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyEvent);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadEvents = async () => {
    setLoading(true);
    const { data } = await eventService.all({ q, status });
    setEvents(data.events);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(loadEvents, 250);
    return () => clearTimeout(timer);
  }, [q, status]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyEvent);
    setModalOpen(true);
  };

  const openEdit = (event) => {
    setEditing(event);
    setForm({
      title: event.title,
      description: event.description,
      venue: event.venue,
      event_date: String(event.event_date).slice(0, 10),
      start_time: formatTime(event.start_time),
      end_time: formatTime(event.end_time),
      total_seats: event.total_seats,
      status: event.status,
    });
    setModalOpen(true);
  };

  const saveEvent = async (submitEvent) => {
    submitEvent.preventDefault();
    try {
      if (editing) {
        await eventService.update(editing.id, form);
        toast.success('Event updated');
      } else {
        await eventService.create(form);
        toast.success('Event created');
      }
      setModalOpen(false);
      loadEvents();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const deleteEvent = async () => {
    try {
      await eventService.remove(deleteTarget.id);
      toast.success('Event deleted');
      setDeleteTarget(null);
      loadEvents();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateField = (key, value) => setForm((item) => ({ ...item, [key]: value }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">Event registration</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Manage campus events</h1>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}>
          <Plus size={18} /> Create event
        </button>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput value={q} onChange={setQ} placeholder="Search by event, venue, or description" />
          <FilterDropdown value={status} onChange={setStatus} options={['Open', 'Full', 'Closed', 'Cancelled']} placeholder="Status" />
          <button type="button" className="btn-secondary" onClick={() => { setQ(''); setStatus(''); }}>
            Clear
          </button>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          rows={events}
          columns={[
            {
              key: 'title',
              header: 'Event',
              render: (row) => (
                <div className="min-w-64">
                  <p className="font-bold text-slate-900">{row.title}</p>
                  <p className="text-xs text-slate-500">{row.venue} - {formatDate(row.event_date)} at {formatTime(row.start_time)}</p>
                </div>
              ),
            },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            {
              key: 'seats',
              header: 'Seats',
              render: (row) => (
                <div className="min-w-40">
                  <ProgressBar label={`${row.registered_seats}/${row.total_seats}`} value={seatPercentage(row.registered_seats, row.total_seats)} />
                </div>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <Link to={`/admin/events/${row.id}/registrations`} className="icon-button" title="Registrations">
                    <Users size={17} />
                  </Link>
                  <button type="button" className="icon-button" onClick={() => openEdit(row)} title="Edit">
                    <Edit size={17} />
                  </button>
                  <button type="button" className="icon-button" onClick={() => setDeleteTarget(row)} title="Delete">
                    <Trash2 size={17} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit event' : 'Create event'}>
        <form onSubmit={saveEvent} className="grid gap-4 md:grid-cols-2">
          <FormInput label="Title" value={form.title} onChange={(event) => updateField('title', event.target.value)} required />
          <FormInput label="Venue" value={form.venue} onChange={(event) => updateField('venue', event.target.value)} required />
          <FormInput label="Event date" type="date" value={form.event_date} onChange={(event) => updateField('event_date', event.target.value)} required />
          <FormInput label="Total seats" type="number" min="1" value={form.total_seats} onChange={(event) => updateField('total_seats', event.target.value)} required />
          <FormInput label="Start time" type="time" value={form.start_time} onChange={(event) => updateField('start_time', event.target.value)} required />
          <FormInput label="End time" type="time" value={form.end_time} onChange={(event) => updateField('end_time', event.target.value)} required />
          <FormSelect label="Status" value={form.status} onChange={(event) => updateField('status', event.target.value)} options={['Open', 'Full', 'Closed', 'Cancelled']} />
          <TextArea className="md:col-span-2" label="Description" value={form.description} onChange={(event) => updateField('description', event.target.value)} required />
          <div className="flex justify-end gap-3 md:col-span-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Save event' : 'Create event'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete event"
        message={`Delete "${deleteTarget?.title}" and its registrations?`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteEvent}
      />
    </div>
  );
};

export default ManageEvents;
