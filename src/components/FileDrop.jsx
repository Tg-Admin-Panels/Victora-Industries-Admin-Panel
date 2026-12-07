import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, Maximize2, RefreshCw, UploadCloud, Video, X } from 'lucide-react';

// Full-screen view of the picked / saved file
function Lightbox({ kind, src, onClose }) {
  useEffect(() => {
    // capture + stopImmediatePropagation so Escape closes only this, not the form modal behind it
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/90 p-3 backdrop-blur-sm sm:p-8" onClick={onClose}>
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-5 sm:top-5"
        aria-label="Close preview"
      >
        <X className="h-6 w-6" />
      </button>
      <div className="max-h-full max-w-full" onClick={(e) => e.stopPropagation()}>
        {kind === 'video' ? (
          <video src={src} className="max-h-[85vh] supports-[height:1dvh]:max-h-[85dvh] max-w-full rounded-xl bg-black" controls autoPlay playsInline />
        ) : (
          <img src={src} alt="" className="max-h-[85vh] supports-[height:1dvh]:max-h-[85dvh] max-w-full rounded-xl object-contain" />
        )}
      </div>
    </div>,
    document.body
  );
}

/**
 * Drag & drop / click to pick one file, with preview.
 * kind: 'image' | 'video'
 * current: URL of the file already saved (shown until a new one is picked)
 */
export default function FileDrop({ kind = 'image', file, onFile, current, error, hint, maxMB, aspect = 'aspect-video' }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState('');
  const [pickError, setPickError] = useState('');
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = kind === 'video' ? 'video/mp4,video/webm,video/ogg,video/quicktime' : 'image/jpeg,image/png,image/webp,image/avif,image/gif';
  const src = preview || current;

  const pick = (f) => {
    if (!f) return;
    if (!f.type.startsWith(`${kind}/`)) return setPickError(`Please choose ${kind === 'video' ? 'a video' : 'an image'} file`);
    if (maxMB && f.size > maxMB * 1024 * 1024) return setPickError(`File is ${(f.size / 1048576).toFixed(1)} MB – max ${maxMB} MB`);
    setPickError('');
    onFile(f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    pick(e.dataTransfer.files?.[0]);
  };

  const Icon = kind === 'video' ? Video : ImagePlus;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`group relative w-full overflow-hidden rounded-2xl border-2 border-dashed transition ${aspect}
          ${drag ? 'border-brand bg-brand-soft' : error ? 'border-brand/60 bg-brand-soft/40' : 'border-slate-200 bg-slate-50 hover:border-navy/30'}`}
      >
        {src ? (
          <>
            {kind === 'video' ? (
              <video key={src} src={src} className="h-full w-full bg-navy object-cover" muted loop autoPlay playsInline controls />
            ) : (
              <button type="button" onClick={() => setZoom(true)} className="block h-full w-full cursor-zoom-in" aria-label="View full size">
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            )}
            <div className="absolute right-2 top-2 z-10 flex gap-1.5 sm:right-3 sm:top-3">
              <button
                type="button"
                onClick={() => setZoom(true)}
                className="inline-flex items-center rounded-lg bg-white/95 p-1.5 text-heading shadow hover:bg-white"
                title="View full size"
                aria-label="View full size"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-heading shadow hover:bg-white"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Change
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center sm:gap-3 sm:p-6"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white sm:h-14 sm:w-14 sm:rounded-2xl text-navy shadow-sm ring-1 ring-slate-200">
              {drag ? <UploadCloud className="h-6 w-6" /> : <Icon className="h-6 w-6" />}
            </span>
            <span className="text-sm font-semibold text-heading">
              Drop {kind === 'video' ? 'a video' : 'an image'} here or <span className="text-brand">browse</span>
            </span>
            {hint && <span className="text-[11px] leading-snug text-slate-400 sm:text-xs">{hint}</span>}
          </button>
        )}
        <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = '';
          }} />
      </div>
      {file && (
        <p className="mt-2 truncate text-xs text-slate-500">
          {file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB
        </p>
      )}
      {(pickError || error) && <p className="field-error">{pickError || error}</p>}
      {zoom && src && <Lightbox kind={kind} src={src} onClose={() => setZoom(false)} />}
    </div>
  );
}
