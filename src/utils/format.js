export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'A';

export const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr${h > 1 ? 's' : ''} ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} day${d > 1 ? 's' : ''} ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const weekRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // Monday
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const mon = (d) => d.toLocaleDateString('en-US', { month: 'short' });
  const day = (d) => String(d.getDate()).padStart(2, '0');
  return mon(start) === mon(end)
    ? `${mon(start)} ${day(start)} – ${day(end)}, ${end.getFullYear()}`
    : `${mon(start)} ${day(start)} – ${mon(end)} ${day(end)}, ${end.getFullYear()}`;
};

// Moves an item up (-1) or down (+1) in an array and returns a new array
export const moveItem = (list, index, dir) => {
  const to = index + dir;
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[to]] = [copy[to], copy[index]];
  return copy;
};
