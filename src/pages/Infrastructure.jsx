import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, ExternalLink, Pencil, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { cldImage } from '../api/cloudinary.js';
import { moveItem } from '../utils/format.js';
import InfraIcon from '../utils/infraIcons.jsx';
import PageHeader from '../components/PageHeader.jsx';
import InfraCardForm from '../components/InfraCardForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Toggle from '../components/Toggle.jsx';
import Spinner from '../components/Spinner.jsx';

function SectionHeading() {
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    api
      .get('/infrastructure/section')
      .then((r) => {
        const v = { label: r.data.label || '', title: r.data.title || '', subtitle: r.data.subtitle || '' };
        setForm(v);
        setSaved(v);
      })
      .catch((e) => {
        toast.error(errMsg(e, 'Could not load section'));
        setFailed(true);
      });
  }, []);

  useEffect(load, [load]);

  const dirty = form && saved && JSON.stringify(form) !== JSON.stringify(saved);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api.put('/infrastructure/section', form);
      const v = { label: r.data.label || '', title: r.data.title || '', subtitle: r.data.subtitle || '' };
      setForm(v);
      setSaved(v);
      toast.success('Section heading saved');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={save} className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-heading">Section Heading</h2>
          <p className="text-[13px] text-slate-400">Text shown above the cards on the home page</p>
        </div>
        <button type="submit" className="btn-navy w-full sm:w-auto" disabled={!dirty || saving}>
          {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />} Save Heading
        </button>
      </div>

      {!form && failed ? (
        <div className="flex h-24 flex-col items-center justify-center gap-3 text-sm text-slate-500">
          Could not load the section heading.
          <button type="button" className="btn-ghost" onClick={load}>
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      ) : !form ? (
        <div className="flex h-24 items-center justify-center">
          <Spinner className="h-6 w-6 text-brand" />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Small label</label>
                <input className="input" value={form.label} onChange={set('label')} />
              </div>
              <div>
                <label className="label">Title</label>
                <input className="input" value={form.title} onChange={set('title')} />
              </div>
            </div>
            <div>
              <label className="label">Subtitle</label>
              <textarea rows={2} className="input resize-none" value={form.subtitle} onChange={set('subtitle')} />
            </div>
          </div>

          {/* preview */}
          <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-5 text-center sm:px-6 ring-1 ring-slate-100">
            <span className="inline-flex items-center gap-2.5 text-xs font-bold uppercase text-brand">
              <span className="h-[3px] w-6 rounded bg-brand" /> {form.label || '—'}
            </span>
            <p className="mt-1.5 break-words text-lg font-bold tracking-tight text-heading sm:text-xl">{form.title || '—'}</p>
            <p className="mt-1.5 max-w-md text-[13px] font-medium text-[#2b3550]">{form.subtitle}</p>
          </div>
        </div>
      )}
    </form>
  );
}

function CardItem({ card, index, total, busy, onEdit, onDelete, onToggle, onMove }) {
  return (
    <div className={`card group flex flex-col overflow-hidden transition ${card.isActive ? '' : 'opacity-70'}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img src={cldImage(card.image, 700)} alt={card.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <span className="absolute left-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-lg bg-white/95 px-2 text-xs font-bold text-heading shadow">
          {index + 1}
        </span>
        <span className="absolute right-2.5 top-2.5">
          <StatusBadge active={card.isActive} />
        </span>
        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-brand" />
      </div>
      <div className="flex items-center gap-2.5 px-4 py-3">
        <InfraIcon name={card.icon} className="h-7 w-7 shrink-0 text-brand" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-heading">{card.name}</p>
          {card.link ? (
            <p className="flex min-w-0 items-center gap-1 text-xs text-slate-400">
              <ExternalLink className="h-3 w-3 shrink-0" /> <span className="truncate">{card.link}</span>
            </p>
          ) : (
            <p className="text-xs text-slate-300">No link</p>
          )}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 px-2.5 py-2">
        <div className="pl-2">
          <Toggle checked={card.isActive} onChange={() => onToggle(card)} disabled={busy} label="Show on website" />
        </div>
        <div className="flex items-center">
          <button className="icon-btn" onClick={() => onMove(index, -1)} disabled={busy || index === 0} title="Move left">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button className="icon-btn" onClick={() => onMove(index, 1)} disabled={busy || index === total - 1} title="Move right">
            <ArrowRight className="h-4 w-4" />
          </button>
          <button className="icon-btn" onClick={() => onEdit(card)} title="Edit">
            <Pencil className="h-4 w-4" />
          </button>
          <button className="icon-btn hover:bg-brand-soft hover:text-brand" onClick={() => onDelete(card)} title="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Infrastructure() {
  const [cards, setCards] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [params, setParams] = useSearchParams();

  const load = useCallback(() => {
    api
      .get('/infrastructure/cards')
      .then((r) => setCards(r.data))
      .catch((e) => {
        toast.error(errMsg(e, 'Could not load cards'));
        setCards([]);
      });
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (params.get('new')) {
      openNew();
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  function openNew() {
    setEditing(null);
    setFormOpen(true);
  }

  const onSaved = (saved) =>
    setCards((list) => (list.some((c) => c._id === saved._id) ? list.map((c) => (c._id === saved._id ? saved : c)) : [...list, saved]));

  const onToggle = async (card) => {
    setBusy(true);
    try {
      const r = await api.patch(`/infrastructure/cards/${card._id}/toggle`);
      onSaved(r.data);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const onMove = async (index, dir) => {
    const next = moveItem(cards, index, dir);
    const prev = cards;
    setCards(next);
    setBusy(true);
    try {
      const r = await api.put('/infrastructure/cards/reorder', { ids: next.map((c) => c._id) });
      setCards(r.data);
    } catch (e) {
      setCards(prev);
      toast.error(errMsg(e, 'Could not change order'));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/infrastructure/cards/${toDelete._id}`);
      setCards((list) => list.filter((c) => c._id !== toDelete._id));
      toast.success('Card deleted');
      setToDelete(null);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader title="Infrastructure" subtitle="“World-Class Infrastructure” section of the home page">
        <button className="btn-primary" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add Card
        </button>
      </PageHeader>

      <SectionHeading />

      <div className="mb-3 mt-6 flex items-center justify-between sm:mt-7">
        <h2 className="text-base font-bold text-heading">
          Cards {cards && <span className="font-medium text-slate-400">({cards.length})</span>}
        </h2>
        <p className="hidden text-[13px] text-slate-400 sm:block">Use the arrows to change the order on the website</p>
      </div>

      {!cards ? (
        <div className="flex h-48 items-center justify-center">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      ) : cards.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Building2 className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-bold text-heading">No cards yet</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">Add Press Shop, Weld Shop, Tool Room and other facilities.</p>
          <button className="btn-primary mt-5" onClick={openNew}>
            <Plus className="h-4 w-4" /> Add First Card
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
          {cards.map((c, i) => (
            <CardItem
              key={c._id}
              card={c}
              index={i}
              total={cards.length}
              busy={busy}
              onEdit={(cd) => {
                setEditing(cd);
                setFormOpen(true);
              }}
              onDelete={setToDelete}
              onToggle={onToggle}
              onMove={onMove}
            />
          ))}
        </div>
      )}

      <InfraCardForm open={formOpen} card={editing} onClose={() => setFormOpen(false)} onSaved={onSaved} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
        title="Delete card?"
        message={
          <>
            “<b className="text-heading">{toDelete?.name}</b>” and its image will be removed permanently.
          </>
        }
      />
    </>
  );
}
