import { Bell, LogOut, Menu, Moon, Sun, UserCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { announcementService } from '../services/announcementService';
import { getErrorMessage } from '../services/api';
import PriorityBadge from './PriorityBadge';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [dark, setDark] = useState(() => localStorage.getItem('cusit_theme') === 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('cusit_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        const { data } = await announcementService.all();
        setAnnouncements(data.announcements.slice(0, 5));
      } catch (error) {
        setAnnouncements([]);
      }
    };
    loadAnnouncements();
  }, []);

  const unreadCount = useMemo(() => announcements.filter((item) => !item.read_at).length, [announcements]);

  const markRead = async (announcement) => {
    try {
      await announcementService.markRead(announcement.id);
      setAnnouncements((items) => items.map((item) => (item.id === announcement.id ? { ...item, read_at: new Date().toISOString() } : item)));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-xl lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" className="icon-button lg:hidden" onClick={onMenuClick} aria-label="Open sidebar" title="Menu">
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">CUSIT Skillathon 2026</p>
            <h1 className="truncate text-lg font-black text-slate-950 sm:text-xl">CUSIT Smart Campus Portal</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="icon-button" onClick={() => setDark((value) => !value)} aria-label="Toggle theme" title="Theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <div className="relative">
            <button type="button" className="icon-button relative" onClick={() => setOpen((value) => !value)} aria-label="Notifications" title="Notifications">
              <Bell size={18} />
              {unreadCount ? <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unreadCount}</span> : null}
            </button>
            {open ? (
              <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-card border border-slate-200 bg-white shadow-card">
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="text-sm font-bold text-slate-950">Notifications</p>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {announcements.length ? (
                    announcements.map((item) => (
                      <button key={item.id} type="button" className="block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50" onClick={() => markRead(item)}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="line-clamp-1 text-sm font-bold text-slate-900">{item.title}</p>
                          <PriorityBadge priority={item.priority} />
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{item.message}</p>
                      </button>
                    ))
                  ) : (
                    <p className="px-4 py-6 text-sm text-slate-500">No active notices.</p>
                  )}
                </div>
                <Link to={user?.role === 'admin' ? '/admin/announcements' : '/student/announcements'} className="block bg-slate-50 px-4 py-3 text-center text-sm font-bold text-primary">
                  View all
                </Link>
              </div>
            ) : null}
          </div>

          <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
            <UserCircle className="text-slate-400" size={24} />
            <div className="max-w-40">
              <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
              <p className="text-xs font-medium capitalize text-slate-500">{user?.role}</p>
            </div>
          </div>

          <button type="button" className="icon-button" onClick={logout} aria-label="Logout" title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
