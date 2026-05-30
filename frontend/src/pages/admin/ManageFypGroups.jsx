import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, UserCheck } from 'lucide-react';
import DataTable from '../../components/DataTable';
import FilterDropdown from '../../components/FilterDropdown';
import FormSelect from '../../components/FormSelect';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import ProgressBar from '../../components/ProgressBar';
import StatusBadge from '../../components/StatusBadge';
import { fypService } from '../../services/fypService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const ManageFypGroups = () => {
  const [searchParams] = useSearchParams();
  const [groups, setGroups] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [selected, setSelected] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [supervisorId, setSupervisorId] = useState('');

  const loadGroups = async () => {
    setLoading(true);
    const { data } = await fypService.groups();
    setGroups(data.groups);
    setSupervisors(data.supervisors);
    setLoading(false);
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const openActions = (group) => {
    setSelected(group);
    setReviewStatus(group.status === 'Pending' ? 'In Review' : group.status);
    setSupervisorId(group.supervisor_id || '');
  };

  const saveActions = async () => {
    try {
      if (reviewStatus !== selected.status) {
        await fypService.review(selected.id, { status: reviewStatus });
      }
      if (supervisorId && Number(supervisorId) !== Number(selected.supervisor_id)) {
        await fypService.assignSupervisor(selected.id, { supervisor_id: supervisorId });
      }
      toast.success('FYP group updated');
      setSelected(null);
      loadGroups();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const visibleGroups = useMemo(() => {
    if (!statusFilter) return groups;
    if (statusFilter === 'pending_reviews') {
      return groups.filter((group) => ['Pending', 'In Review'].includes(group.status));
    }
    return groups.filter((group) => group.status === statusFilter);
  }, [groups, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">FYP coordination</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Review groups and assign supervisors</h1>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <FilterDropdown
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'pending_reviews', label: 'Pending reviews' },
              'Pending',
              'In Review',
              'Approved',
              'Rejected',
              'Completed',
            ]}
            placeholder="FYP status"
          />
          <button type="button" className="btn-secondary" onClick={() => setStatusFilter('')}>
            Clear
          </button>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          rows={visibleGroups}
          columns={[
            {
              key: 'group_name',
              header: 'Group',
              render: (row) => <div className="min-w-64"><p className="font-bold text-slate-900">{row.group_name}</p><p className="text-xs text-slate-500">{row.project_title}</p></div>,
            },
            { key: 'leader_name', header: 'Leader' },
            { key: 'members', header: 'Members', render: (row) => row.member_count },
            { key: 'supervisor', header: 'Supervisor', render: (row) => row.supervisor_name || 'Not assigned' },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'progress', header: 'Progress', render: (row) => <div className="min-w-36"><ProgressBar label="Milestones" value={row.progress} /></div> },
            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <button type="button" className="icon-button" onClick={() => openActions(row)} title="Review">
                    <UserCheck size={17} />
                  </button>
                  <Link to={`/admin/fyp/${row.id}`} className="icon-button" title="Details">
                    <Eye size={17} />
                  </Link>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Review FYP group">
        {selected ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="font-black text-slate-950">{selected.group_name}</h3>
              <p className="mt-1 text-sm text-slate-500">{selected.project_title}</p>
              <p className="mt-2 text-xs font-semibold text-slate-400">Submitted {formatDate(selected.created_at)}</p>
            </div>
            <FormSelect label="Review status" value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)} options={['In Review', 'Approved', 'Rejected']} />
            <FormSelect
              label="Supervisor"
              value={supervisorId}
              onChange={(event) => setSupervisorId(event.target.value)}
              options={supervisors.map((supervisor) => ({ value: supervisor.id, label: `${supervisor.name} - ${supervisor.department}` }))}
            />
            <div className="flex justify-end gap-3">
              <button type="button" className="btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={saveActions}>Save review</button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ManageFypGroups;
