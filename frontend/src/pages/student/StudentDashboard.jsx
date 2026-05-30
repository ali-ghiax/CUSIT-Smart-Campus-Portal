import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CalendarDays, ClipboardList, Megaphone, Plus, Users } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import Loader from '../../components/Loader';
import PriorityBadge from '../../components/PriorityBadge';
import ProgressBar from '../../components/ProgressBar';
import StatusBadge from '../../components/StatusBadge';
import { dashboardService } from '../../services/dashboardService';
import { formatDate, formatDateTime, formatTime } from '../../utils/formatters';

const StudentDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    dashboardService.student().then(({ data }) => setData(data));
  }, []);

  if (!data) return <Loader label="Loading student dashboard" />;

  const cards = [
    { title: 'My Complaints', value: data.cards.myComplaints, icon: ClipboardList, accent: 'bg-primary' },
    { title: 'Pending Complaints', value: data.cards.pendingComplaints, icon: Bell, accent: 'bg-amber-500' },
    { title: 'Registered Events', value: data.cards.registeredEvents, icon: CalendarDays, accent: 'bg-teal-500' },
    { title: 'Upcoming Events', value: data.cards.upcomingEvents, icon: CalendarDays, accent: 'bg-indigo-500' },
    { title: 'FYP Status', value: data.cards.fypStatus, icon: Users, accent: 'bg-violet-500' },
    { title: 'Notifications', value: data.cards.notifications, icon: Megaphone, accent: 'bg-rose-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="page-kicker">Student dashboard</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Your campus activity</h1>
          <p className="mt-2 text-sm text-slate-500">Track complaints, event registrations, FYP progress, and announcements in one place.</p>
        </div>
        <Link to="/student/complaints/new" className="btn-primary"><Plus size={18} /> Submit complaint</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => <DashboardCard key={card.title} {...card} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="section-title">Recent complaint updates</h2>
            <Link to="/student/complaints" className="text-sm font-bold text-primary">View all</Link>
          </div>
          <div className="space-y-3">
            {data.sections.recentComplaints.map((complaint) => (
              <div key={complaint.id} className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-slate-900">{complaint.title}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(complaint.updated_at)}</p>
                </div>
                <StatusBadge status={complaint.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="section-title">FYP milestone progress</h2>
          <div className="mt-4">
            <ProgressBar label={data.sections.fyp?.group_name || 'No group submitted'} value={data.cards.fypProgress || 0} />
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-500">{data.sections.fyp?.project_title || 'Create your FYP group to start milestone tracking.'}</p>
          <Link to="/student/fyp" className="btn-secondary mt-5 w-full">Open FYP workspace</Link>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft xl:col-span-2">
          <h2 className="section-title">Upcoming registered events</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {data.sections.upcomingRegisteredEvents.map((event) => (
              <article key={event.id} className="rounded-2xl border border-slate-100 p-4">
                <p className="font-black text-slate-950">{event.title}</p>
                <p className="mt-2 text-sm text-slate-500">{event.venue}</p>
                <p className="mt-2 text-xs font-bold text-slate-400">{formatDate(event.event_date)} - {formatTime(event.start_time)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="section-title">Latest announcements</h2>
          <div className="mt-4 space-y-3">
            {data.sections.announcements.map((announcement) => (
              <div key={announcement.id} className="rounded-2xl bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-slate-900">{announcement.title}</p>
                  <PriorityBadge priority={announcement.priority} />
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{announcement.message}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-card border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="section-title">Personal activity timeline</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {data.sections.timeline.map((item) => (
            <div key={`${item.type}-${item.title}-${item.occurred_at}`} className="border-l-2 border-primary bg-slate-50 p-4">
              <p className="text-xs font-black uppercase text-slate-400">{item.type}</p>
              <p className="mt-1 font-bold text-slate-900">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">{item.status} - {formatDateTime(item.occurred_at)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;
