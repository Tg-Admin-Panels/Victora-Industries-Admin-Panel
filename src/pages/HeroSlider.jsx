import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, Clapperboard, Link2, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { cldImage, cldVideoThumb } from '../api/cloudinary.js';
import { moveItem } from '../utils/format.js';
import PageHeader from '../components/PageHeader.jsx';
import HeroSlideForm from '../components/HeroSlideForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Toggle from '../components/Toggle.jsx';
import Spinner from '../components/Spinner.jsx';

function SlideCard({ slide, index, total, onEdit, onDelete, onToggle, onMove, busy }) {
  return (
    <div className="card flex flex-col overflow-hidden md:flex-row">
      {/* video */}
      <div className="relative aspect-video shrink-0 bg-navy md:aspect-auto md:w-[240px] lg:w-[280px]">
        <video
          src={slide.video}
          poster={slide.poster ? cldImage(slide.poster, 700) : cldVideoThumb(slide.video, 700) || undefined}
          className="h-full w-full object-cover"
          muted
          loop
          playsInline
          preload="metadata"
          onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
          onMouseLeave={(e) => e.currentTarget.pause()}
        />
        <span className="absolute left-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-lg bg-white/95 px-2 text-xs font-bold text-heading shadow">
          {index + 1}
        </span>
        {!slide.videoPublicId && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
            <Link2 className="h-3 w-3" /> External URL
          </span>
        )}
      </div>

      {/* text */}
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge active={slide.isActive} />
          {slide.tag && (
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <span className="h-[2px] w-5 bg-brand" /> {slide.tag}
            </span>
          )}
        </div>
        <h3 className="mt-2 break-words text-base font-bold leading-snug text-heading sm:text-lg">
          {slide.title} {slide.highlight && <span className="text-brand">{slide.highlight}</span>}
        </h3>
        {slide.description && <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{slide.description}</p>}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 md:mt-4">
          <label className="flex items-center gap-2.5 text-[13px] font-medium text-slate-600">
            <Toggle checked={slide.isActive} onChange={() => onToggle(slide)} disabled={busy} label="Show on website" />
            Show on website
          </label>
          <div className="ml-auto flex items-center gap-1">
            <button className="icon-btn" onClick={() => onMove(index, -1)} disabled={busy || index === 0} title="Move up">
              <ArrowUp className="h-4 w-4" />
            </button>
            <button className="icon-btn" onClick={() => onMove(index, 1)} disabled={busy || index === total - 1} title="Move down">
              <ArrowDown className="h-4 w-4" />
            </button>
            <button className="icon-btn" onClick={() => onEdit(slide)} title="Edit">
              <Pencil className="h-4 w-4" />
            </button>
            <button className="icon-btn hover:bg-brand-soft hover:text-brand" onClick={() => onDelete(slide)} title="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroSlider() {
  const [slides, setSlides] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [params, setParams] = useSearchParams();

  const load = useCallback(() => {
    api
      .get('/hero/all')
      .then((r) => setSlides(r.data))
      .catch((e) => {
        toast.error(errMsg(e, 'Could not load slides'));
        setSlides([]);
      });
  }, []);

  useEffect(load, [load]);

  // /hero-slider?new=1 opens the add form (from dashboard quick action)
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
    setSlides((list) => {
      const exists = list.some((s) => s._id === saved._id);
      return exists ? list.map((s) => (s._id === saved._id ? saved : s)) : [...list, saved];
    });

  const onToggle = async (slide) => {
    setBusy(true);
    try {
      const r = await api.patch(`/hero/${slide._id}/toggle`);
      onSaved(r.data);
      toast.success(r.data.isActive ? 'Slide is now visible' : 'Slide hidden');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const onMove = async (index, dir) => {
    const next = moveItem(slides, index, dir);
    const prev = slides;
    setSlides(next);
    setBusy(true);
    try {
      const r = await api.put('/hero/reorder', { ids: next.map((s) => s._id) });
      setSlides(r.data);
    } catch (e) {
      setSlides(prev);
      toast.error(errMsg(e, 'Could not change order'));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/hero/${toDelete._id}`);
      setSlides((list) => list.filter((s) => s._id !== toDelete._id));
      toast.success('Slide deleted');
      setToDelete(null);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = slides?.filter((s) => s.isActive).length ?? 0;

  return (
    <>
      <PageHeader
        title="Hero Slider"
        subtitle={slides ? `${slides.length} slide${slides.length === 1 ? '' : 's'} · ${activeCount} shown on the home page` : 'Home page video slides'}
      >
        <button className="btn-primary" onClick={openNew}>
          <Plus className="h-4 w-4" /> Add Slide
        </button>
      </PageHeader>

      {!slides ? (
        <div className="flex h-64 items-center justify-center">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      ) : slides.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Clapperboard className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-bold text-heading">No slides yet</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500">Add a video with a title and description – it will appear in the home page hero.</p>
          <button className="btn-primary mt-5" onClick={openNew}>
            <Plus className="h-4 w-4" /> Add First Slide
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {slides.map((s, i) => (
            <SlideCard
              key={s._id}
              slide={s}
              index={i}
              total={slides.length}
              busy={busy}
              onEdit={(sl) => {
                setEditing(sl);
                setFormOpen(true);
              }}
              onDelete={setToDelete}
              onToggle={onToggle}
              onMove={onMove}
            />
          ))}
        </div>
      )}

      <HeroSlideForm open={formOpen} slide={editing} onClose={() => setFormOpen(false)} onSaved={onSaved} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
        title="Delete slide?"
        message={
          <>
            “<b className="text-heading">{toDelete?.title} {toDelete?.highlight}</b>” and its video will be removed permanently.
          </>
        }
      />
    </>
  );
}
