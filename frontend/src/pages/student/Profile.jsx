import { Mail, UserCircle } from 'lucide-react';
import ProgressBar from '../../components/ProgressBar';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';

const Profile = () => {
  const { user } = useAuth();
  const fields = ['name', 'email', 'department', 'semester', 'registration_no'];
  const completed = fields.filter((field) => Boolean(user?.[field])).length;
  const completion = Math.round((completed / fields.length) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="page-kicker">Profile</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Student profile</h1>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-white">
            <UserCircle size={42} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-black text-slate-950">{user?.name}</h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-500"><Mail size={16} /> {user?.email}</p>
          </div>
          <div className="w-full sm:w-64">
            <ProgressBar label="Profile completion" value={completion} tone="success" />
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-black uppercase text-slate-400">Department</p>
            <p className="mt-1 font-bold text-slate-900">{user?.department || '-'}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-black uppercase text-slate-400">Semester</p>
            <p className="mt-1 font-bold text-slate-900">{user?.semester || '-'}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-black uppercase text-slate-400">Registration number</p>
            <p className="mt-1 font-bold text-slate-900">{user?.registration_no || '-'}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-black uppercase text-slate-400">Joined</p>
            <p className="mt-1 font-bold text-slate-900">{formatDate(user?.created_at)}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
