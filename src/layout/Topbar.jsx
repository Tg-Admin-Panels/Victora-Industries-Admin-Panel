import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ExternalLink, KeyRound, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';
import ChangePasswordModal from '../components/ChangePasswordModal.jsx';

const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || '';

export default function Topbar({ onMenu }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const doLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b sm:h-[76px] border-slate-200/70 bg-white/90 px-4 backdrop-blur sm:px-6 lg:h-[92px] lg:px-9">
      <button onClick={onMenu} className="icon-btn h-10 w-10 sm:h-11 sm:w-11" aria-label="Toggle menu">
        <Menu className="h-6 w-6" />
      </button>

      <div className="flex items-center gap-3">
        {WEBSITE_URL && (
          <a href={WEBSITE_URL} target="_blank" rel="noreferrer" className="btn-ghost hidden sm:inline-flex">
            <ExternalLink className="h-4 w-4" /> View Website
          </a>
        )}

        <div className="relative" ref={ref}>
          <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-slate-100">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-sm font-bold text-white sm:h-11 sm:w-11 sm:text-[15px] lg:h-12 lg:w-12">
              {initials(admin?.name)}
            </span>
            <ChevronDown className={`h-5 w-5 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white py-2 shadow-xl ring-1 ring-slate-200">
              <div className="border-b border-slate-100 px-4 pb-3 pt-1">
                <p className="truncate font-semibold text-heading">{admin?.name}</p>
                <p className="truncate text-sm text-slate-400">{admin?.email}</p>
              </div>
              <button
                onClick={() => {
                  setOpen(false);
                  setPwdOpen(true);
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-heading hover:bg-slate-50"
              >
                <KeyRound className="h-4 w-4" /> Change Password
              </button>
              <button onClick={doLogout} className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-brand hover:bg-brand-soft">
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>

      <ChangePasswordModal open={pwdOpen} onClose={() => setPwdOpen(false)} />
    </header>
  );
}
