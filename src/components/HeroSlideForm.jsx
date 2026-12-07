import { useEffect, useState } from 'react';
import { Link2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { MAX_IMAGE_MB, MAX_VIDEO_MB, discardUpload, uploadToCloudinary } from '../api/cloudinary.js';
import Modal from './Modal.jsx';
import FileDrop from './FileDrop.jsx';
import Toggle from './Toggle.jsx';
import Spinner from './Spinner.jsx';

const EMPTY = {
  tag: '',
  title: '',
  highlight: '',
  description: '',
  primaryButtonText: 'Explore Our Solutions',
  primaryButtonLink: '#infrastructure',
  secondaryButtonText: 'About Victora',
  secondaryButtonLink: '#about',
  videoUrl: '',
  isActive: true,
};

const fromSlide = (s) => ({
  tag: s.tag || '',
  title: s.title || '',
  highlight: s.highlight || '',
  description: s.description || '',
  primaryButtonText: s.primaryButton?.text || '',
  primaryButtonLink: s.primaryButton?.link || '',
  secondaryButtonText: s.secondaryButton?.text || '',
  secondaryButtonLink: s.secondaryButton?.link || '',
  videoUrl: s.videoPublicId ? '' : s.video, // external URL slides have no Cloudinary id
  isActive: s.isActive,
});

// Small copy of the website hero text panel, so the admin sees how it will look
function Preview({ form, videoSrc }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-navy">
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="order-2 px-4 py-5 sm:order-1 sm:px-5 sm:py-6">
          {form.tag && (
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[3px] w-9 bg-brand" />
              <span className="text-[10px] font-medium uppercase tracking-wide text-white/90">{form.tag}</span>
            </div>
          )}
          <p className="break-words text-base font-bold leading-snug text-white sm:text-lg">
            {form.title || 'Your slide title'} {form.highlight && <span className="text-brand">{form.highlight}</span>}
          </p>
          {form.description && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/75">{form.description}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {form.primaryButtonText && (
              <span className="rounded-md bg-brand px-3 py-1.5 text-[10px] font-semibold text-white">{form.primaryButtonText}</span>
            )}
            {form.secondaryButtonText && (
              <span className="rounded-md border border-white/40 px-3 py-1.5 text-[10px] font-semibold text-white">{form.secondaryButtonText}</span>
            )}
          </div>
        </div>
        <div className="order-1 aspect-video bg-navy-900 sm:order-2 sm:aspect-auto">
          {videoSrc ? (
            <video key={videoSrc} src={videoSrc} className="h-full w-full object-cover" muted loop autoPlay playsInline />
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center text-xs text-white/40">Video preview</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HeroSlideForm({ open, slide, onClose, onSaved }) {
  const isEdit = Boolean(slide);
  const [form, setForm] = useState(EMPTY);
  const [videoFile, setVideoFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [source, setSource] = useState('upload'); // 'upload' | 'url'
  const [errors, setErrors] = useState({});
  const [progress, setProgress] = useState(null); // { label, pct } while saving
  const [filePreview, setFilePreview] = useState('');
  const [removePoster, setRemovePoster] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(slide ? fromSlide(slide) : EMPTY);
    setSource(slide && !slide.videoPublicId ? 'url' : 'upload');
    setVideoFile(null);
    setPosterFile(null);
    setRemovePoster(false);
    setErrors({});
    setProgress(null);
  }, [open, slide]);

  useEffect(() => {
    if (!videoFile) {
      setFilePreview('');
      return undefined;
    }
    const u = URL.createObjectURL(videoFile);
    setFilePreview(u);
    return () => URL.revokeObjectURL(u);
  }, [videoFile]);

  const busy = progress !== null;
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const currentUploaded = slide?.videoPublicId ? slide.video : '';
  const currentPoster = slide?.poster && !removePoster ? slide.poster : '';
  const previewVideo =
    source === 'upload' ? filePreview || currentUploaded : /^https?:\/\//.test(form.videoUrl) ? form.videoUrl : '';

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (source === 'upload' && !videoFile && !currentUploaded) e.video = 'Please upload a video';
    if (source === 'url' && !/^https?:\/\//.test(form.videoUrl.trim())) e.videoUrl = 'Enter a valid video URL (https://…)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;

    const uploaded = []; // new Cloudinary files, removed again if saving fails
    try {
      // 1. upload new files straight to Cloudinary
      let video;
      if (source === 'upload' && videoFile) {
        setProgress({ label: 'Uploading video', pct: 0 });
        video = await uploadToCloudinary(videoFile, {
          target: 'hero',
          resourceType: 'video',
          onProgress: (pct) => setProgress({ label: 'Uploading video', pct }),
        });
        uploaded.push(video);
      }
      let poster;
      if (posterFile) {
        setProgress({ label: 'Uploading poster', pct: 0 });
        poster = await uploadToCloudinary(posterFile, {
          target: 'hero',
          resourceType: 'image',
          onProgress: (pct) => setProgress({ label: 'Uploading poster', pct }),
        });
        uploaded.push(poster);
      }

      // 2. save the slide (JSON) in our backend
      setProgress({ label: 'Saving', pct: 100 });
      const body = {
        tag: form.tag.trim(),
        title: form.title.trim(),
        highlight: form.highlight.trim(),
        description: form.description.trim(),
        primaryButton: { text: form.primaryButtonText.trim(), link: form.primaryButtonLink.trim() },
        secondaryButton: { text: form.secondaryButtonText.trim(), link: form.secondaryButtonLink.trim() },
        isActive: form.isActive,
      };
      if (video) Object.assign(body, { video: video.url, videoPublicId: video.publicId });
      if (source === 'url') Object.assign(body, { video: form.videoUrl.trim(), videoPublicId: '' });
      if (poster) Object.assign(body, { poster: poster.url, posterPublicId: poster.publicId });
      else if (removePoster) body.poster = '';

      const res = isEdit ? await api.put(`/hero/${slide._id}`, body) : await api.post('/hero', body);
      toast.success(isEdit ? 'Slide updated' : 'Slide added');
      onSaved(res.data);
      onClose();
    } catch (err) {
      uploaded.forEach(discardUpload);
      toast.error(err.response ? errMsg(err, 'Could not save slide') : err.message);
    } finally {
      setProgress(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={busy}
      size="max-w-5xl"
      title={isEdit ? 'Edit Hero Slide' : 'Add Hero Slide'}
      subtitle="Video on one side, text on the other – exactly like the website hero."
      footer={
        <>
          {busy && (
            <div className="flex w-full items-center gap-3 sm:mr-auto sm:w-56">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress.pct}%` }} />
              </div>
              <span className="text-xs font-semibold text-slate-500">{progress.pct}%</span>
            </div>
          )}
          <button type="button" className="btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" form="hero-form" className="btn-primary" disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />}
            {busy ? `${progress.label}…` : isEdit ? <>Save<span className="hidden sm:inline"> Changes</span></> : 'Add Slide'}
          </button>
        </>
      }
    >
      <form id="hero-form" onSubmit={submit} className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
        {/* ---------- Left: texts ---------- */}
        <div className="space-y-5">
          <div>
            <label className="label">Tag line <span className="block font-normal text-slate-400 sm:inline">(small text above title)</span></label>
            <input className="input" placeholder="Industrial Automation Solutions" value={form.tag} onChange={set('tag')} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div>
              <label className="label">Title *</label>
              <input
                className={`input ${errors.title ? 'input-error' : ''}`}
                placeholder="Engineering Automation for a Stronger"
                value={form.title}
                onChange={set('title')}
              />
              {errors.title && <p className="field-error">{errors.title}</p>}
            </div>
            <div>
              <label className="label">Red word</label>
              <input className="input" placeholder="Tomorrow" value={form.highlight} onChange={set('highlight')} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              className="input resize-none"
              placeholder="We design and deliver innovative automation solutions…"
              value={form.description}
              onChange={set('description')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Button 1 text</label>
              <input className="input" value={form.primaryButtonText} onChange={set('primaryButtonText')} />
            </div>
            <div>
              <label className="label">Button 1 link</label>
              <input className="input" placeholder="#infrastructure" value={form.primaryButtonLink} onChange={set('primaryButtonLink')} />
            </div>
            <div className="border-t border-slate-100 pt-4 sm:border-0 sm:pt-0">
              <label className="label">Button 2 text</label>
              <input className="input" value={form.secondaryButtonText} onChange={set('secondaryButtonText')} />
            </div>
            <div>
              <label className="label">Button 2 link</label>
              <input className="input" placeholder="#about" value={form.secondaryButtonLink} onChange={set('secondaryButtonLink')} />
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-heading">Show on website</span>
              <span className="block text-xs text-slate-400">Hidden slides stay saved but are not shown</span>
            </span>
            <Toggle checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} label="Show on website" />
          </label>
        </div>

        {/* ---------- Right: media + preview ---------- */}
        <div className="space-y-5 border-t border-slate-100 pt-6 lg:border-0 lg:pt-0">
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="label mb-0">Video *</span>
              <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
                {[
                  ['upload', Upload, 'Upload'],
                  ['url', Link2, 'URL'],
                ].map(([key, Icon, text]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSource(key)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition ${
                      source === key ? 'bg-white text-heading shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {text}
                  </button>
                ))}
              </div>
            </div>

            {source === 'upload' ? (
              <FileDrop
                kind="video"
                file={videoFile}
                current={currentUploaded}
                onFile={(f) => {
                  setVideoFile(f);
                  setErrors((er) => ({ ...er, video: undefined }));
                }}
                error={errors.video}
                maxMB={MAX_VIDEO_MB}
                hint={`MP4 / WebM · up to ${MAX_VIDEO_MB} MB · 1920×1080 recommended`}
              />
            ) : (
              <>
                <input
                  className={`input ${errors.videoUrl ? 'input-error' : ''}`}
                  placeholder="https://cdn.example.com/hero.mp4"
                  value={form.videoUrl}
                  onChange={set('videoUrl')}
                />
                {errors.videoUrl && <p className="field-error">{errors.videoUrl}</p>}
                <p className="mt-1.5 text-xs text-slate-400">Direct link to an .mp4 / .webm file.</p>
              </>
            )}
          </div>

          <div>
            <span className="label">Poster image <span className="block font-normal text-slate-400 sm:inline">(optional, shown while video loads)</span></span>
            <FileDrop
              kind="image"
              file={posterFile}
              current={currentPoster}
              onFile={(f) => {
                setPosterFile(f);
                setRemovePoster(false);
              }}
              maxMB={MAX_IMAGE_MB}
              hint={`JPG / PNG / WebP · up to ${MAX_IMAGE_MB} MB`}
            />
            {(posterFile || currentPoster) && (
              <button
                type="button"
                onClick={() => {
                  setPosterFile(null);
                  if (slide?.poster) setRemovePoster(true);
                }}
                className="mt-1.5 text-xs font-semibold text-brand hover:underline"
              >
                Remove poster
              </button>
            )}
          </div>

          <div>
            <span className="label">Live preview</span>
            <Preview form={form} videoSrc={previewVideo} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
