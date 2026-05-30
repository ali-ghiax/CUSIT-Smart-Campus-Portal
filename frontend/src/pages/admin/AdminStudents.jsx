import { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import SearchInput from '../../components/SearchInput';
import { userService } from '../../services/userService';
import { formatDate } from '../../utils/formatters';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  const loadStudents = async () => {
    setLoading(true);
    const { data } = await userService.students({ q });
    setStudents(data.students);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(loadStudents, 250);
    return () => clearTimeout(timer);
  }, [q]);

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Student records</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Registered students</h1>
        <p className="mt-2 text-sm text-slate-500">View student profiles, registrations, complaints, and FYP participation from one admin list.</p>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
        <SearchInput value={q} onChange={setQ} placeholder="Search by name, email, registration, or department" />
      </section>

      {loading ? (
        <Loader />
      ) : (
        <DataTable
          rows={students}
          emptyTitle="No students found"
          columns={[
            {
              key: 'student',
              header: 'Student',
              render: (row) => (
                <div className="min-w-64">
                  <p className="font-bold text-slate-900">{row.name}</p>
                  <p className="text-xs text-slate-500">{row.email}</p>
                </div>
              ),
            },
            { key: 'registration_no', header: 'Registration No' },
            { key: 'department', header: 'Department' },
            { key: 'semester', header: 'Semester' },
            { key: 'complaints_count', header: 'Complaints' },
            { key: 'event_registrations_count', header: 'Events' },
            { key: 'fyp_group_name', header: 'FYP Group', render: (row) => row.fyp_group_name || '-' },
            { key: 'created_at', header: 'Joined', render: (row) => formatDate(row.created_at) },
          ]}
        />
      )}
    </div>
  );
};

export default AdminStudents;
