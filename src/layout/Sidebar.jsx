import { NavLink, useNavigate } from 'react-router-dom';
import { Building2, Clapperboard, LayoutGrid, LogOut, PanelTop, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/hero-slider', label: 'Hero Slider', icon: Clapperboard },
  { to: '/infrastructure', label: 'Infrastructure', icon: Building2 },
  { to: '/page-banners', label: 'Page Banners', icon: PanelTop },
];

export default function Sidebar({ collapsed, mobileOpen, onClose }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const doLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* mobile backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-navy-900/50 backdrop-blur-sm transition-opacity lg:hidden ${
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] max-w-[85vw] flex-col bg-navy text-white transition-all duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
          ${collapsed ? 'lg:w-[88px]' : 'lg:w-[280px]'}`}
      >
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5 sm:h-[76px] lg:h-[92px]">
          <div className={`overflow-hidden rounded-xl bg-white px-3 py-2 ${collapsed ? 'lg:w-12 lg:px-1.5' : ''}`}>
            <img
              src="/logo.png"
              alt="Victora Industries"
              className={`h-8 w-auto max-w-none object-left sm:h-10 ${collapsed ? 'lg:h-9' : ''}`}
            />
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="thin-scroll flex-1 space-y-1.5 overflow-y-auto px-4 py-5 lg:py-6">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-4 rounded-xl px-4 py-3.5 text-[16px] font-semibold transition
                ${isActive ? 'bg-brand text-white shadow-lg shadow-brand/25' : 'text-white/80 hover:bg-white/[0.07] hover:text-white'}
                ${collapsed ? 'lg:justify-center lg:px-0' : ''}`
              }
            >
              <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={1.8} />
              <span className={collapsed ? 'lg:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Profile */}
        <div className={`flex shrink-0 items-center gap-3 border-t border-white/10 px-5 py-4 lg:py-5 ${collapsed ? 'lg:flex-col lg:px-2' : ''}`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-base font-bold">
            {initials(admin?.name)}
          </div>
          <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
            <p className="truncate text-[15px] font-semibold">{admin?.name}</p>
            <p className="truncate text-sm text-white/60">{admin?.email}</p>
          </div>
          <button onClick={doLogout} className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white" title="Logout" aria-label="Logout">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </aside>
    </>
  );
}
