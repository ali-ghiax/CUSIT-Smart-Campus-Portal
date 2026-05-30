import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import FormSelect from '../../components/FormSelect';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import ProgressBar from '../../components/ProgressBar';
import StatusBadge from '../../components/StatusBadge';
import TextArea from '../../components/TextArea';
import { fypService } from '../../services/fypService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const emptyMilestone = { title: '', description: '', due_date: '', status: 'Pending', remarks: '' };

const FypDetails = () => {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [milestone, setMilestone] = useState(emptyMilestone);

  const loadGroup = async () => {
    setLoading(true);
    const { data } = await fypService.groupById(id);
    setGroup(data.group);
    setLoading(false);
  };

  useEffect(() => {
    loadGroup();
  }, [id]);

  const createMilestone = async (event) => {
    event.preventDefault();
    try {
      await fypService.createMilestone(id, milestone);
      toast.success('Milestone created');
      setModalOpen(false);
      setMilestone(emptyMilestone);
      loadGroup();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateMilestoneStatus = async (milestoneId, status) => {
    try {
      await fypService.updateMilestone(milestoneId, { status });
      toast.success('Milestone updated');
      loadGroup();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">FYP group details</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">{group.group_name}</h1>
          <p className="mt-2 text-sm text-slate-500">{group.project_title}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-primary" onClick={() => setModalOpen(true)}><Plus size={18} /> Add milestone</button>
          <Link to="/admin/fyp" className="btn-secondary">Back</Link>
        </div>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <article className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={group.status} />
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{group.supervisor_name || 'No supervisor'}</span>
          </div>
          <p className="mt-5 text-sm leading-7 text-slate-600">{group.project_description}</p>
          <div className="mt-6">
            <ProgressBar label="Milestone progress" value={group.progress} />
          </div>
        </article>

        <aside className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="section-title">Members</h2>
          <div className="mt-4 space-y-3">
            {group.members.map((member) => (
              <div key={member.id} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-bold text-slate-900">{member.name}</p>
                <p className="text-xs text-slate-500">{member.role} - {member.registration_no}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>

      <DataTable
        rows={group.milestones}
        emptyTitle="No milestones created"
        columns={[
          { key: 'title', header: 'Milestone', render: (row) => <div className="min-w-64"><p className="font-bold text-slate-900">{row.title}</p><p className="text-xs text-slate-500">{row.description}</p></div> },
          { key: 'due_date', header: 'Due date', render: (row) => formatDate(row.due_date) },
          { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
          { key: 'remarks', header: 'Remarks', render: (row) => row.remarks || '-' },
          {
            key: 'actions',
            header: 'Update',
            render: (row) => (
              <select className="form-field min-w-40" value={row.status} onChange={(event) => updateMilestoneStatus(row.id, event.target.value)}>
                {['Pending', 'Submitted', 'Approved', 'Needs Revision'].map((status) => <option key={status}>{status}</option>)}
              </select>
            ),
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create milestone">
        <form onSubmit={createMilestone} className="grid gap-4 md:grid-cols-2">
          <FormInput label="Title" value={milestone.title} onChange={(event) => setMilestone((item) => ({ ...item, title: event.target.value }))} required />
          <FormInput label="Due date" type="date" value={milestone.due_date} onChange={(event) => setMilestone((item) => ({ ...item, due_date: event.target.value }))} required />
          <FormSelect label="Status" value={milestone.status} onChange={(event) => setMilestone((item) => ({ ...item, status: event.target.value }))} options={['Pending', 'Submitted', 'Approved', 'Needs Revision']} />
          <TextArea className="md:col-span-2" label="Description" value={milestone.description} onChange={(event) => setMilestone((item) => ({ ...item, description: event.target.value }))} required />
          <TextArea className="md:col-span-2" label="Remarks" value={milestone.remarks} onChange={(event) => setMilestone((item) => ({ ...item, remarks: event.target.value }))} />
          <div className="flex justify-end gap-3 md:col-span-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary">Create milestone</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FypDetails;
