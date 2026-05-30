import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, SlidersHorizontal } from 'lucide-react';
import DataTable from '../../components/DataTable';
import FilterDropdown from '../../components/FilterDropdown';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import PriorityBadge from '../../components/PriorityBadge';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import TextArea from '../../components/TextArea';
import FormSelect from '../../components/FormSelect';
import { complaintService } from '../../services/complaintService';
import { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

const categories = ['IT Support', 'Hostel', 'Transport', 'Examination', 'Accounts', 'Academics', 'Library', 'Other'];
const priorities = ['Low', 'Medium', 'High', 'Urgent'];
const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'];

const ManageComplaints = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [summary, setSummary] = useState([]);
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    priority: searchParams.get('priority') || '',
    status: searchParams.get('status') || '',
  });
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ status: 'In Progress', admin_response: '' });

  const loadComplaints = async () => {
    setLoading(true);
    const { data } = await complaintService.all(filters);
    setComplaints(data.complaints);
    setSummary(data.summary);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(loadComplaints, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const activeFilters = useMemo(() => Object.values(filters).filter(Boolean).length, [filters]);

  const openReview = (complaint) => {
    setSelected(complaint);
    setForm({ status: complaint.status, admin_response: complaint.admin_response || '' });
  };

  const updateComplaint = async () => {
    try {
      await complaintService.updateStatus(selected.id, form);
      toast.success('Complaint updated');
      setSelected(null);
      loadComplaints();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Complaint management</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Resolve student service requests</h1>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {summary.map((item) => (
          <div key={item.status} className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
            <p className="text-sm font-bold text-slate-500">{item.status}</p>
            <p className="mt-2 text-2xl font-black text-slate-950">{item.count}</p>
          </div>
        ))}
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput value={filters.q} onChange={(q) => setFilters((item) => ({ ...item, q }))} placeholder="Search title, student, registration" />
          <FilterDropdown value={filters.category} onChange={(category) => setFilters((item) => ({ ...item, category }))} options={categories} placeholder="Category" />
          <FilterDropdown value={filters.priority} onChange={(priority) => setFilters((item) => ({ ...item, priority }))} options={priorities} placeholder="Priority" />
          <FilterDropdown value={filters.status} onChange={(status) => setFilters((item) => ({ ...item, status }))} options={statuses} placeholder="Status" />
          <button type="button" className="btn-secondary" onClick={() => setFilters({ q: '', category: '', priority: '', status: '' })}>
            <SlidersHorizontal size={17} /> Clear {activeFilters ? `(${activeFilters})` : ''}
          </button>
        </div>
      </section>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          rows={complaints}
          columns={[
            {
              key: 'title',
              header: 'Complaint',
              render: (row) => (
                <div className="min-w-64">
                  <p className="font-bold text-slate-900">{row.title}</p>
                  <p className="text-xs text-slate-500">{row.student_name} - {row.registration_no}</p>
                </div>
              ),
            },
            { key: 'category', header: 'Category' },
            { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'created_at', header: 'Updated', render: (row) => formatDateTime(row.updated_at) },
            {
              key: 'actions',
              header: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <button type="button" className="icon-button" onClick={() => openReview(row)} title="Review">
                    <SlidersHorizontal size={17} />
                  </button>
                  <Link to={`/admin/complaints/${row.id}`} className="icon-button" title="Details">
                    <Eye size={17} />
                  </Link>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Update complaint status">
        {selected ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="font-black text-slate-950">{selected.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{selected.description}</p>
            </div>
            <FormSelect label="Status" value={form.status} onChange={(event) => setForm((item) => ({ ...item, status: event.target.value }))} options={statuses} />
            <TextArea label="Admin response" value={form.admin_response} onChange={(event) => setForm((item) => ({ ...item, admin_response: event.target.value }))} placeholder="Write a clear response for the student" />
            <div className="flex justify-end gap-3">
              <button type="button" className="btn-secondary" onClick={() => setSelected(null)}>
                Cancel
              </button>
              <button type="button" className="btn-primary" onClick={updateComplaint}>
                Save update
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ManageComplaints;
