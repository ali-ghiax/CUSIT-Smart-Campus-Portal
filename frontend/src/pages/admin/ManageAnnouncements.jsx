import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Edit, Plus, Trash2 } from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import PriorityBadge from '../../components/PriorityBadge';
import TextArea from '../../components/TextArea';
import { announcementService } from '../../services/announcementService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const emptyAnnouncement = { title: '', message: '', priority: 'Normal', audience: 'All', expiry_date: '' };

const ManageAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyAnnouncement);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAnnouncements = async () => {
    setLoading(true);
    const { data } = await announcementService.all();
    setAnnouncements(data.announcements);
    setLoading(false);
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyAnnouncement);
    setModalOpen(true);
  };

  const openEdit = (announcement) => {
    setEditing(announcement);
    setForm({
      title: announcement.title,
      message: announcement.message,
      priority: announcement.priority,
      audience: announcement.audience,
      expiry_date: announcement.expiry_date ? String(announcement.expiry_date).slice(0, 10) : '',
    });
    setModalOpen(true);
  };

  const saveAnnouncement = async (event) => {
    event.preventDefault();
    try {
      if (editing) {
        await announcementService.update(editing.id, form);
        toast.success('Announcement updated');
      } else {
        await announcementService.create(form);
        toast.success('Announcement published');
      }
      setModalOpen(false);
      loadAnnouncements();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const deleteAnnouncement = async () => {
    try {
      await announcementService.remove(deleteTarget.id);
      toast.success('Announcement deleted');
      setDeleteTarget(null);
      loadAnnouncements();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateField = (key, value) => setForm((item) => ({ ...item, [key]: value }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">Smart notifications</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Announcements center</h1>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}><Plus size={18} /> Add announcement</button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          rows={announcements}
          columns={[
            { key: 'title', header: 'Announcement', render: (row) => <div className="min-w-72"><p className="font-bold text-slate-900">{row.title}</p><p className="line-clamp-1 text-xs text-slate-500">{row.message}</p></div> },
            { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
            { key: 'audience', header: 'Audience' },
            { key: 'expiry_date', header: 'Expires', render: (row) => row.expiry_date ? formatDate(row.expiry_date) : 'No expiry' },
            { key: 'state', header: 'State', render: (row) => row.is_expired ? <span className="font-bold text-rose-600">Expired</span> : <span className="font-bold text-emerald-600">Active</span> },
            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <button type="button" className="icon-button" onClick={() => openEdit(row)} title="Edit"><Edit size={17} /></button>
                  <button type="button" className="icon-button" onClick={() => setDeleteTarget(row)} title="Delete"><Trash2 size={17} /></button>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit announcement' : 'Create announcement'}>
        <form onSubmit={saveAnnouncement} className="grid gap-4 md:grid-cols-2">
          <FormInput className="md:col-span-2" label="Title" value={form.title} onChange={(event) => updateField('title', event.target.value)} required />
          <FormSelect label="Priority" value={form.priority} onChange={(event) => updateField('priority', event.target.value)} options={['Normal', 'Important', 'Urgent']} />
          <FormSelect label="Audience" value={form.audience} onChange={(event) => updateField('audience', event.target.value)} options={['All', 'Students', 'Admins']} />
          <FormInput label="Expiry date" type="date" value={form.expiry_date} onChange={(event) => updateField('expiry_date', event.target.value)} />
          <TextArea className="md:col-span-2" label="Message" value={form.message} onChange={(event) => updateField('message', event.target.value)} required />
          <div className="flex justify-end gap-3 md:col-span-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Save announcement' : 'Publish announcement'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete announcement"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteAnnouncement}
      />
    </div>
  );
};

export default ManageAnnouncements;
