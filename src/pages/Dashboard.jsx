import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CalendarDays, Clapperboard, Eye, EyeOff, Heading, Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { cldImage } from '../api/cloudinary.js';
import { timeAgo, weekRange } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Spinner from '../components/Spinner.jsx';

function StatCard({ icon: Icon, value, label, note, tone }) {
  return (
    <div className="card flex items-start justify-between gap-3 p-5 sm:p-6">
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-snug text-slate-500 sm:text-[15px]">{label}</p>
        <p className="mt-2.5 text-[30px] font-bold leading-none text-heading sm:text-[34px]">{value}</p>
        {note && <p className="mt-2 text-sm font-semibold text-emerald-600">{note}</p>}
      </div>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl ${tone}`}>
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} />
      </span>
    </div>
  );
}

function Donut({ title, active, total, link }) {
  const pct = total ? active / total : 0;
  const pctLabel = Math.round(pct * 100);
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div className="card p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-heading">{title}</h2>
        <Link to={link} className="text-sm font-semibold text-brand hover:underline">Manage</Link>
      </div>
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <div className="relative h-36 w-36 shrink-0 sm:h-44 sm:w-44">
          <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
            <circle cx="90" cy="90" r={r} fill="none" stroke="#ecfdf5" strokeWidth="22" />
            <circle
              cx="90" cy="90" r={r} fill="none" stroke="#10b981" strokeWidth="22" strokeLinecap={pct > 0 && pct < 1 ? 'round' : 'butt'}
              strokeDasharray={`${c * pct} ${c}`} className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-emerald-600">{pctLabel}%</span>
            <span className="text-sm font-medium text-slate-400">Live</span>
          </div>
        </div>
        <div className="w-full">
          <ul className="space-y-4 text-[15px]">
            {[
              ['Active (visible)', active, 'bg-emerald-500'],
              ['Hidden', total - active, 'bg-emerald-50 ring-1 ring-emerald-200'],
            ].map(([l, v, dot]) => (
              <li key={l} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-3 font-medium text-heading">
                  <span className={`h-3 w-3 shrink-0 rounded-full ${dot}`} /> {l}
                </span>
                <span className="whitespace-nowrap text-slate-500">
                  {v} ({total ? Math.round((v / total) * 100) : 0}%)
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-500">Live on website</span>
              <span className="font-semibold text-heading">
                {active} <span className="font-normal text-slate-400">of {total}</span>
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-50">
              <div className="h-full rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${pctLabel}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    api
      .get('/dashboard/stats')
      .then((r) => setData(r.data))
      .catch((e) => {
        toast.error(errMsg(e, 'Could not load dashboard'));
        setFailed(true);
      });
  }, []);

  useEffect(load, [load]);

  return (
    <>
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[28px] font-bold text-heading sm:text-[32px]">Dashboard</h1>
        <span className="inline-flex items-center gap-3 self-start rounded-xl bg-white px-4 py-2.5 text-sm sm:px-5 sm:py-3 sm:text-[15px] font-medium text-heading shadow-card ring-1 ring-heading/5">
          <CalendarDays className="h-5 w-5 text-slate-400" /> {weekRange()}
        </span>
      </div>

      {!data && failed ? (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <p className="font-semibold text-heading">Could not load the dashboard</p>
          <p className="mt-1 text-sm text-slate-500">Check your connection and try again.</p>
          <button className="btn-ghost mt-5" onClick={load}>
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      ) : !data ? (
        <div className="flex h-64 items-center justify-center">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            <StatCard icon={Clapperboard} value={data.hero.total} label="Hero Slides" tone="bg-brand-soft text-brand" />
            <StatCard icon={Eye} value={data.hero.active} label="Live Slides" tone="bg-blue-50 text-blue-600" />
            <StatCard icon={Building2} value={data.infrastructure.total} label="Infrastructure Cards" tone="bg-violet-50 text-violet-600" />
            <StatCard icon={EyeOff} value={data.hero.inactive + data.infrastructure.inactive} label="Hidden Items" tone="bg-amber-50 text-amber-600" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 sm:gap-6 xl:grid-cols-2">
            <Donut title="Hero Slider Status" active={data.hero.active} total={data.hero.total} link="/hero-slider" />
            <Donut title="Infrastructure Status" active={data.infrastructure.active} total={data.infrastructure.total} link="/infrastructure" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-6 sm:gap-6 xl:grid-cols-3">
            {/* Recent updates */}
            <div className="card p-5 sm:p-7 xl:col-span-2">
              <h2 className="text-lg font-bold text-heading">Recent Updates</h2>
              {data.recent.length === 0 ? (
                <p className="mt-6 text-slate-500">Nothing yet. Add your first hero slide or infrastructure card.</p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {data.recent.slice(0, 5).map((r) => (
                    <li key={`${r.type}-${r.id}`} className="flex items-center gap-3 py-3.5 sm:gap-4">
                      {r.thumb ? (
                        <img src={cldImage(r.thumb, 120)} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                          <Clapperboard className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-heading">{r.title}</p>
                        <p className="truncate text-sm text-slate-400">
                          {r.type === 'hero' ? 'Hero Slider' : 'Infrastructure'} ·{' '}
                          {new Date(r.updatedAt) - new Date(r.createdAt) < 2000 ? 'Added' : 'Updated'} {timeAgo(r.updatedAt)}
                        </p>
                      </div>
                      <StatusBadge active={r.isActive} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick actions */}
            <div className="card flex flex-col p-5 sm:p-7">
              <h2 className="text-lg font-bold text-heading">Quick Actions</h2>
              <p className="mt-0.5 text-sm text-slate-400">Shortcuts to common tasks</p>
              <div className="mt-5 grid flex-1 gap-3 md:grid-cols-3 xl:auto-rows-fr xl:grid-cols-1">
                {[
                  { to: '/hero-slider?new=1', icon: Clapperboard, tone: 'bg-brand-soft text-brand', title: 'Add Hero Slide', sub: 'Upload a new video slide' },
                  { to: '/infrastructure?new=1', icon: Building2, tone: 'bg-violet-50 text-violet-600', title: 'Add Infrastructure Card', sub: 'New shop / facility card' },
                  { to: '/infrastructure', icon: Heading, tone: 'bg-blue-50 text-blue-600', title: 'Edit Section Heading', sub: 'Label, title and subtitle' },
                ].map((a) => (
                  <Link
                    key={a.title}
                    to={a.to}
                    className="group flex items-center gap-3.5 rounded-xl border border-slate-100 bg-white px-4 py-3.5 transition hover:border-slate-200 hover:bg-slate-50 hover:shadow-sm"
                  >
                    <span className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${a.tone}`}>
                      <a.icon className="h-5 w-5" strokeWidth={1.8} />
                      {a.to.includes('new=1') && (
                        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white shadow ring-1 ring-slate-200">
                          <Plus className="h-3 w-3 text-heading" strokeWidth={2.5} />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-snug text-heading">{a.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-slate-400">{a.sub}</span>
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-navy group-hover:text-white">
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
