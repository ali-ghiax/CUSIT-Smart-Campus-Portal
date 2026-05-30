export const formatDate = (value) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en', { month: 'short', day: '2-digit', year: 'numeric' }).format(new Date(value));
};

export const formatTime = (value) => {
  if (!value) return '-';
  return String(value).slice(0, 5);
};

export const formatDateTime = (value) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
};

export const seatPercentage = (registered = 0, total = 1) => Math.min(100, Math.round((registered / Math.max(total, 1)) * 100));
