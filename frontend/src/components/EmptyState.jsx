import { Inbox } from 'lucide-react';

const EmptyState = ({ title = 'No records found', message = 'There is nothing to show here yet.', action }) => (
  <div className="rounded-card border border-dashed border-slate-300 bg-white p-8 text-center shadow-soft">
    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
      <Inbox size={22} />
    </div>
    <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{message}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

export default EmptyState;
