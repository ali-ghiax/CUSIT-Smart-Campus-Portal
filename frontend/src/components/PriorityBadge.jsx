const priorityStyles = {
  Low: 'bg-slate-100 text-slate-700 ring-slate-200',
  Medium: 'bg-blue-50 text-blue-700 ring-blue-200',
  High: 'bg-orange-50 text-orange-700 ring-orange-200',
  Urgent: 'bg-red-50 text-red-700 ring-red-200',
  Normal: 'bg-slate-100 text-slate-700 ring-slate-200',
  Important: 'bg-amber-50 text-amber-700 ring-amber-200',
};

const PriorityBadge = ({ priority }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${priorityStyles[priority] || priorityStyles.Urgent}`}>
    {priority}
  </span>
);

export default PriorityBadge;
