import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Loader from '../../components/Loader';
import PriorityBadge from '../../components/PriorityBadge';
import StatusBadge from '../../components/StatusBadge';
import { complaintService } from '../../services/complaintService';
import { formatDateTime } from '../../utils/formatters';

const ComplaintDetails = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    complaintService.all().then(({ data }) => {
      setComplaint(data.complaints.find((item) => String(item.id) === String(id)) || null);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <Loader />;
  if (!complaint) {
    return (
      <div className="rounded-card border border-slate-200 bg-white p-8 shadow-soft">
        <h1 className="text-2xl font-black text-slate-950">Complaint not found</h1>
        <Link to="/admin/complaints" className="btn-primary mt-5">Back to complaints</Link>
      </div>
    );
  }

  const timeline = [
    { label: 'Submitted', value: formatDateTime(complaint.created_at) },
    { label: `Current status: ${complaint.status}`, value: formatDateTime(complaint.updated_at) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">Complaint #{complaint.id}</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">{complaint.title}</h1>
        </div>
        <Link to="/admin/complaints" className="btn-secondary">Back</Link>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <article className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex flex-wrap gap-2">
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{complaint.category}</span>
          </div>
          <p className="mt-6 whitespace-pre-line text-sm leading-7 text-slate-600">{complaint.description}</p>
          <div className="mt-6 rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-black text-slate-950">Admin response</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{complaint.admin_response || 'No response has been added yet.'}</p>
          </div>
        </article>

        <aside className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="section-title">Student</h2>
          <div className="mt-4 space-y-3 text-sm">
            <p><span className="font-bold text-slate-900">Name:</span> {complaint.student_name}</p>
            <p><span className="font-bold text-slate-900">Email:</span> {complaint.student_email}</p>
            <p><span className="font-bold text-slate-900">Registration:</span> {complaint.registration_no}</p>
            <p><span className="font-bold text-slate-900">Department:</span> {complaint.department}</p>
          </div>
          <h2 className="section-title mt-8">Status timeline</h2>
          <div className="mt-4 space-y-4">
            {timeline.map((item) => (
              <div key={item.label} className="border-l-2 border-primary pl-4">
                <p className="text-sm font-bold text-slate-900">{item.label}</p>
                <p className="text-xs text-slate-500">{item.value}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
};

export default ComplaintDetails;
