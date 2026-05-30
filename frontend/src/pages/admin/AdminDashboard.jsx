import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BellRing, CalendarDays, CheckCircle2, ClipboardList, Plus, Users } from 'lucide-react';
import ChartCard from '../../components/ChartCard';
import DashboardCard from '../../components/DashboardCard';
import DataTable from '../../components/DataTable';
import Loader from '../../components/Loader';
import PriorityBadge from '../../components/PriorityBadge';
import ProgressBar from '../../components/ProgressBar';
import StatusBadge from '../../components/StatusBadge';
import { dashboardService } from '../../services/dashboardService';
import { formatDate, formatDateTime, seatPercentage } from '../../utils/formatters';

const colors = ['#0f3d68', '#14b8a6', '#f59e0b', '#ef4444', '#6366f1'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    dashboardService.admin().then(({ data }) => setData(data));
  }, []);

  if (!data) return <Loader label="Loading admin dashboard" />;

  const cards = [
    { title: 'Total Students', value: data.cards.totalStudents, icon: Users, accent: 'bg-primary', to: '/admin/students' },
    { title: 'Total Complaints', value: data.cards.totalComplaints, icon: ClipboardList, accent: 'bg-sky-600', to: '/admin/complaints' },
    { title: 'Pending Complaints', value: data.cards.pendingComplaints, icon: BellRing, accent: 'bg-amber-500', to: '/admin/complaints?status=Pending' },
    { title: 'Resolved Complaints', value: data.cards.resolvedComplaints, icon: CheckCircle2, accent: 'bg-emerald-500', to: '/admin/complaints?status=Resolved' },
    { title: 'Active Events', value: data.cards.activeEvents, icon: CalendarDays, accent: 'bg-indigo-500', to: '/admin/events?status=Open' },
    { title: 'Event Registrations', value: data.cards.totalEventRegistrations, icon: Users, accent: 'bg-teal-500', to: '/admin/registrations' },
    { title: 'FYP Groups', value: data.cards.fypGroups, icon: Users, accent: 'bg-violet-500', to: '/admin/fyp' },
    { title: 'Pending FYP Reviews', value: data.cards.pendingFypReviews, icon: ClipboardList, accent: 'bg-rose-500', to: '/admin/fyp?status=pending_reviews' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">Admin dashboard</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Campus operations overview</h1>
          <p className="mt-2 text-sm text-slate-500">Monitor service health, pending approvals, and student-facing workflows from one screen.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/events" className="btn-primary">
            <Plus size={18} /> Create event
          </Link>
          <Link to="/admin/announcements" className="btn-secondary">
            Add announcement
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <DashboardCard key={card.title} {...card} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard title="Complaint Status">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.charts.complaintStatus} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
                {data.charts.complaintStatus.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Event Registration Load">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.charts.eventRegistrationChart}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} height={58} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="registrations" fill="#14b8a6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Activity">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.charts.monthlyActivity}>
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="activity" stroke="#0f3d68" fill="#0f3d6822" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Latest complaints</h2>
            <Link to="/admin/complaints" className="text-sm font-bold text-primary">
              Review all
            </Link>
          </div>
          <DataTable
            rows={data.tables.latestComplaints}
            columns={[
              { key: 'title', header: 'Complaint', render: (row) => <div><p className="font-bold text-slate-900">{row.title}</p><p className="text-xs text-slate-500">{row.student_name}</p></div> },
              { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
              { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
              { key: 'created_at', header: 'Date', render: (row) => formatDate(row.created_at) },
            ]}
          />
        </section>

        <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="section-title">FYP progress</h2>
          <div className="mt-4 space-y-4">
            {data.charts.fypProgressChart.map((group) => (
              <ProgressBar key={group.name} label={group.name} value={group.progress} />
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <h2 className="section-title mb-3">Upcoming events</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {data.tables.upcomingEvents.map((event) => (
              <article key={event.id} className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-black text-slate-950">{event.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{event.venue} - {formatDate(event.event_date)}</p>
                  </div>
                  <StatusBadge status={event.status} />
                </div>
                <div className="mt-4">
                  <ProgressBar label={`${event.registered_seats}/${event.total_seats} seats`} value={seatPercentage(event.registered_seats, event.total_seats)} />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="section-title mb-3">Recent registrations</h2>
          <div className="space-y-3">
            {data.tables.recentRegistrations.map((item) => (
              <div key={item.id} className="rounded-card border border-slate-200 bg-white p-4 shadow-soft">
                <p className="font-bold text-slate-900">{item.student_name}</p>
                <p className="mt-1 text-sm text-slate-500">{item.event_title}</p>
                <p className="mt-2 text-xs font-semibold text-slate-400">{formatDateTime(item.registered_at)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
