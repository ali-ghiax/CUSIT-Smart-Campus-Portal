import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import FormInput from '../../components/FormInput';
import Loader from '../../components/Loader';
import ProgressBar from '../../components/ProgressBar';
import StatusBadge from '../../components/StatusBadge';
import TextArea from '../../components/TextArea';
import { fypService } from '../../services/fypService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const FypGroup = () => {
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ group_name: '', project_title: '', project_description: '', members: '' });

  const loadFyp = async () => {
    setLoading(true);
    const { data } = await fypService.my();
    setGroup(data.group);
    setLoading(false);
  };

  useEffect(() => {
    loadFyp();
  }, []);

  const submitGroup = async (event) => {
    event.preventDefault();
    try {
      await fypService.createGroup({
        group_name: form.group_name,
        project_title: form.project_title,
        project_description: form.project_description,
        members: form.members.split(',').map((item) => item.trim()).filter(Boolean),
      });
      toast.success('FYP group submitted');
      loadFyp();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Loader />;

  if (!group) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="page-kicker">FYP management</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Create your FYP group</h1>
          <p className="mt-2 text-sm text-slate-500">Add member emails or registration numbers separated by commas. Your account is automatically added as leader.</p>
        </div>
        <form onSubmit={submitGroup} className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2">
            <FormInput label="Group name" value={form.group_name} onChange={(event) => setForm((item) => ({ ...item, group_name: event.target.value }))} required />
            <FormInput label="Project title" value={form.project_title} onChange={(event) => setForm((item) => ({ ...item, project_title: event.target.value }))} required />
            <FormInput className="md:col-span-2" label="Members" placeholder="student@cusit.edu.pk, CUSIT-BSCS-2026-001" value={form.members} onChange={(event) => setForm((item) => ({ ...item, members: event.target.value }))} />
            <TextArea className="md:col-span-2" label="Project proposal" value={form.project_description} onChange={(event) => setForm((item) => ({ ...item, project_description: event.target.value }))} required />
          </div>
          <div className="mt-6 flex justify-end">
            <button type="submit" className="btn-primary">Submit for review</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">FYP management</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">{group.group_name}</h1>
        <p className="mt-2 text-sm text-slate-500">{group.project_title}</p>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <article className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={group.status} />
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{group.supervisor_name || 'Supervisor not assigned'}</span>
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

      <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="section-title">Milestones</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {group.milestones.map((milestone) => (
            <article key={milestone.id} className="rounded-2xl border border-slate-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-900">{milestone.title}</p>
                  <p className="mt-1 text-xs text-slate-500">Due {formatDate(milestone.due_date)}</p>
                </div>
                <StatusBadge status={milestone.status} />
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-500">{milestone.remarks || milestone.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default FypGroup;
