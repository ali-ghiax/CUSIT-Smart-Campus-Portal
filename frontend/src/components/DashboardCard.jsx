import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const CardBody = ({ title, value, icon: Icon, hint, accent }) => (
  <>
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold tracking-normal text-slate-950">{value}</h3>
      </div>
      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white ${accent}`}>
        {Icon ? <Icon size={21} /> : <ArrowUpRight size={21} />}
      </div>
    </div>
    {hint ? <p className="mt-4 text-xs font-medium text-slate-500">{hint}</p> : null}
  </>
);

const DashboardCard = ({ title, value, icon: Icon, hint, accent = 'bg-primary', to }) => {
  const className = 'group block rounded-card border border-slate-200 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card';

  if (to) {
    return (
      <Link to={to} className={className} title={`Open ${title}`}>
        <CardBody title={title} value={value} icon={Icon} hint={hint || 'Click to view details'} accent={accent} />
      </Link>
    );
  }

  return (
    <div className={className}>
      <CardBody title={title} value={value} icon={Icon} hint={hint} accent={accent} />
    </div>
  );
};

export default DashboardCard;
