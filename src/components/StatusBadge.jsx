export default function StatusBadge({ active }) {
  return active ? (
    <span className="badge bg-emerald-50 text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active
    </span>
  ) : (
    <span className="badge bg-slate-100 text-slate-500">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> Hidden
    </span>
  );
}
