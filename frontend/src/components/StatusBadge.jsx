const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  'In Progress': 'bg-blue-50 text-blue-700 ring-blue-200',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  Escalated: 'bg-red-50 text-red-700 ring-red-200',
  Open: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Full: 'bg-orange-50 text-orange-700 ring-orange-200',
  Closed: 'bg-slate-100 text-slate-700 ring-slate-200',
  Cancelled: 'bg-rose-50 text-rose-700 ring-rose-200',
  Registered: 'bg-blue-50 text-blue-700 ring-blue-200',
  Attended: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'In Review': 'bg-sky-50 text-sky-700 ring-sky-200',
  Completed: 'bg-violet-50 text-violet-700 ring-violet-200',
  Submitted: 'bg-blue-50 text-blue-700 ring-blue-200',
  'Needs Revision': 'bg-orange-50 text-orange-700 ring-orange-200',
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusStyles[status] || 'bg-slate-100 text-slate-700 ring-slate-200'}`}>
    {status || 'Unknown'}
  </span>
);

export default StatusBadge;
