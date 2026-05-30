import { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import PriorityBadge from '../../components/PriorityBadge';
import StatusBadge from '../../components/StatusBadge';
import { complaintService } from '../../services/complaintService';
import { formatDateTime } from '../../utils/formatters';

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complaintService.my().then(({ data }) => {
      setComplaints(data.complaints);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">My complaints</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Track complaint status</h1>
      </div>
      {loading ? <Loader /> : (
        <DataTable
          rows={complaints}
          emptyTitle="No complaints submitted"
          columns={[
            { key: 'title', header: 'Complaint', render: (row) => <div className="min-w-72"><p className="font-bold text-slate-900">{row.title}</p><p className="line-clamp-1 text-xs text-slate-500">{row.description}</p></div> },
            { key: 'category', header: 'Category' },
            { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
            { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'admin_response', header: 'Admin Response', render: (row) => row.admin_response || '-' },
            { key: 'updated_at', header: 'Updated', render: (row) => formatDateTime(row.updated_at) },
          ]}
        />
      )}
    </div>
  );
};

export default MyComplaints;
