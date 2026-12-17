export const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

export const formatMoney = (amount: number) =>
  `Rs. ${new Intl.NumberFormat('en-NP', { maximumFractionDigits: 0 }).format(amount)}`;

export const dateKeyLocal = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const nextDateKeys = (count: number) => {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Array.from({ length: count }, (_, index) => {
    const copy = new Date(today);
    copy.setDate(copy.getDate() + index);
    return dateKeyLocal(copy);
  });
};

export const formatDate = (key: string, options?: Intl.DateTimeFormatOptions) => {
  if (!key) return 'Date to be announced';
  const date = new Date(`${key}T12:00:00`);
  if (Number.isNaN(date.getTime())) return key;
  return new Intl.DateTimeFormat(
    'en-US',
    options || { weekday: 'short', month: 'short', day: 'numeric' }
  ).format(date);
};

export const formatDateFull = (key: string) =>
  formatDate(key, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

export const formatTime = (time: string) => {
  if (!time) return '--:--';
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const normalized = hours % 12 || 12;
  return `${normalized}:${String(minutes).padStart(2, '0')} ${suffix}`;
};

export const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

export const toInputDate = (date: Date) => dateKeyLocal(date);

export const relativeLabel = (key: string) => {
  const today = dateKeyLocal(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (key === today) return 'Today';
  if (key === dateKeyLocal(tomorrow)) return 'Tomorrow';
  return formatDate(key);
};
