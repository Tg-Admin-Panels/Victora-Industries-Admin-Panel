import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, ImageIcon, Pencil, RefreshCw, Trash2, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { cldImage, cldVideoThumb } from '../api/cloudinary.js';
import { defaultFile, pageUrl } from '../utils/bannerPages.js';
import { timeAgo } from '../utils/format.js';
import PageHeader from '../components/PageHeader.jsx';
import BannerForm from '../components/BannerForm.jsx';
import Spinner from '../components/Spinner.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

function Tag({ custom, icon: Icon, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
        custom ? 'bg-brand-soft text-brand' : 'bg-slate-100 text-slate-500'
      }`}
    >
      <Icon className="h-3 w-3" /> {children}
    </span>
  );
}

function BannerCard({ banner, onEdit, onDelete }) {
  const custom = Boolean(banner.video || banner.image || banner.showVideo === false);
  const video = banner.video || defaultFile(banner.page, 'video');
  const image = banner.image ? cldImage(banner.image, 700) : banner.video ? cldVideoThumb(banner.video, 700) : defaultFile(banner.page, 'image');
  const link = pageUrl(banner.page);

  return (
    <div className="card group flex flex-col overflow-hidden">
      <button type="button" onClick={() => onEdit(banner)} className="relative block aspect-[16/9] overflow-hidden bg-navy text-left">
        {banner.showVideo && video ? (
          <video src={video} poster={image || undefined} className="h-full w-full object-cover" muted loop playsInline preload="metadata"
            onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
            onMouseLeave={(e) => e.currentTarget.pause()} />
        ) : image ? (
          <img src={image} alt={banner.name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-white/50">Website default banner</span>
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/70 via-navy/30 to-transparent" />
        <span className="pointer-events-none absolute bottom-2.5 left-3.5 text-base font-bold text-white drop-shadow">{banner.name}</span>
        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-brand" />
      </button>

      <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
        <Tag custom={Boolean(banner.video)} icon={Video}>{banner.video ? 'Custom video' : 'Default video'}</Tag>
        <Tag custom={Boolean(banner.image)} icon={ImageIcon}>{banner.image ? 'Custom image' : 'Default image'}</Tag>
        {!banner.showVideo && <Tag custom icon={ImageIcon}>Image only</Tag>}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 px-4 py-3">
        <p className="truncate text-xs text-slate-400">
          {banner.updatedAt ? `Updated ${timeAgo(banner.updatedAt)}` : `${banner.page}.html`}
        </p>
        <div className="flex items-center">
          {link && (
            <a className="icon-btn" href={link} target="_blank" rel="noreferrer" title="Open page">
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <button className="icon-btn" onClick={() => onEdit(banner)} title="Edit banner">
            <Pencil className="h-4 w-4" />
          </button>
          <button
            className="icon-btn hover:bg-brand-soft hover:text-brand"
            onClick={() => onDelete(banner)}
            disabled={!custom}
            title={custom ? 'Delete custom video & image' : 'Nothing to delete – website default in use'}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PageBanners() {
  const [banners, setBanners] = useState(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    api
      .get('/banners/all')
      .then((r) => setBanners(r.data))
      .catch((e) => {
        toast.error(errMsg(e, 'Could not load banners'));
        setFailed(true);
      });
  }, []);

  useEffect(load, [load]);

  const onSaved = (saved) => setBanners((list) => list.map((b) => (b.page === saved.page ? { ...b, ...saved } : b)));

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const r = await api.delete(`/banners/${toDelete.page}`);
      onSaved(r.data);
      toast.success(`${toDelete.name} banner deleted`);
      setToDelete(null);
    } catch (e) {
      toast.error(errMsg(e, 'Could not delete banner'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader title="Page Banners" subtitle="Top banner video & image of the Company and Infrastructure pages" />

      {!banners && failed ? (
        <div className="card flex h-48 flex-col items-center justify-center gap-3 text-sm text-slate-500">
          Could not load the banners.
          <button className="btn-ghost" onClick={load}>
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      ) : !banners ? (
        <div className="flex h-48 items-center justify-center">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      ) : (
        [...new Set(banners.map((b) => b.group))].map((group, gi) => (
          <section key={group} className={gi ? 'mt-6 sm:mt-8' : ''}>
            <h2 className="mb-3 text-base font-bold text-heading">
              {group} <span className="font-medium text-slate-400">({banners.filter((b) => b.group === group).length})</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {banners
                .filter((b) => b.group === group)
                .map((b) => (
                  <BannerCard key={b.page} banner={b} onEdit={setEditing} onDelete={setToDelete} />
                ))}
            </div>
          </section>
        ))
      )}

      <BannerForm open={Boolean(editing)} banner={editing} onClose={() => setEditing(null)} onSaved={onSaved} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
        title="Delete banner?"
        message={
          <>
            The custom video & image of “<b className="text-heading">{toDelete?.name}</b>” will be deleted permanently. The page will
            show its website default banner again.
          </>
        }
      />
    </>
  );
}
