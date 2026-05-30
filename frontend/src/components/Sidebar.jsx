import {
  Bell,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Megaphone,
  TicketCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const adminLinks = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Complaints', to: '/admin/complaints', icon: ClipboardList },
  { label: 'Events', to: '/admin/events', icon: CalendarDays },
  { label: 'Registrations', to: '/admin/registrations', icon: TicketCheck },
  { label: 'FYP Groups', to: '/admin/fyp', icon: Users },
  { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
];

const studentLinks = [
  { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
  { label: 'Submit Complaint', to: '/student/complaints/new', icon: FileText },
  { label: 'My Complaints', to: '/student/complaints', icon: ClipboardList },
  { label: 'Events', to: '/student/events', icon: CalendarDays },
  { label: 'Registrations', to: '/student/registrations', icon: Bell },
  { label: 'FYP Group', to: '/student/fyp', icon: Users },
  { label: 'Announcements', to: '/student/announcements', icon: Megaphone },
  { label: 'Profile', to: '/student/profile', icon: UserCircle },
];

const Sidebar = ({ role, open, onClose }) => {
  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <>
      <div className={`fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden ${open ? 'block' : 'hidden'}`} onClick={onClose} />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white px-4 py-5 transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-2">
          <NavLink to={role === 'admin' ? '/admin' : '/student'} className="flex items-center gap-3" onClick={onClose}>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-black text-white">CS</div>
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-primary">CUSIT</p>
              <p className="text-xs font-semibold text-slate-500">Smart Campus Portal</p>
            </div>
          </NavLink>
          <button type="button" className="icon-button lg:hidden" onClick={onClose} aria-label="Close sidebar" title="Close">
            <X size={18} />
          </button>
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/admin' || link.to === '/student'}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
              >
                <Icon size={19} />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="rounded-card bg-slate-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{role} workspace</p>
          <p className="mt-2 text-sm font-medium leading-5 text-slate-600">Role-based views keep student records private and admin workflows centralized.</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
