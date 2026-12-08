import dayjs from 'dayjs';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatMonthYear(monthNum, yearNum) {
  const idx = Number(monthNum) - 1;
  const label = MONTH_NAMES[idx] || String(monthNum);
  return `${label} ${yearNum}`;
}

export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-IN');
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  return dayjs(dateInput).format('DD MMM YYYY');
}
