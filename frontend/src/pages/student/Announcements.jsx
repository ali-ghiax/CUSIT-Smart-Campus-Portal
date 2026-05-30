import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Loader from '../../components/Loader';
import PriorityBadge from '../../components/PriorityBadge';
import { announcementService } from '../../services/announcementService';
import { getErrorMessage } from '../../services/api';
import { formatDate, formatDateTime } from '../../utils/formatters';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAnnouncements = async () => {
    setLoading(true);
    const { data } = await announcementService.all();
    setAnnouncements(data.announcements);
    setLoading(false);
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const markRead = async (id) => {
    try {
      await announcementService.markRead(id);
      setAnnouncements((items) => items.map((item) => (item.id === id ? { ...item, read_at: new Date().toISOString() } : item)));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Announcements</p>
        <h1 className="mt-1 text-3xl font-black text-slate-950">Campus notices</h1>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {announcements.map((announcement) => (
            <article key={announcement.id} className={`rounded-card border bg-white p-5 shadow-soft ${announcement.read_at ? 'border-slate-200' : 'border-primary/40'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-slate-950">{announcement.title}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-400">Published {formatDateTime(announcement.created_at)}</p>
                </div>
                <PriorityBadge priority={announcement.priority} />
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">{announcement.message}</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-bold text-slate-400">Expires: {announcement.expiry_date ? formatDate(announcement.expiry_date) : 'No expiry'}</p>
                <button type="button" className={announcement.read_at ? 'btn-secondary' : 'btn-primary'} onClick={() => markRead(announcement.id)}>
                  {announcement.read_at ? 'Read' : 'Mark as read'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Announcements;
