import { useEffect, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { MAX_IMAGE_MB, MAX_VIDEO_MB, discardUpload, uploadToCloudinary } from '../api/cloudinary.js';
import { defaultFile } from '../utils/bannerPages.js';
import Modal from './Modal.jsx';
import FileDrop from './FileDrop.jsx';
import Toggle from './Toggle.jsx';
import Spinner from './Spinner.jsx';

// Small copy of the website page banner (video + light blue shade + title)
function Preview({ name, group, video, image, showVideo }) {
  return (
    <div className="relative aspect-[16/7] overflow-hidden rounded-2xl bg-navy">
      {showVideo && video ? (
        <video key={video} src={video} poster={image || undefined} className="absolute inset-0 h-full w-full object-cover" muted loop autoPlay playsInline />
      ) : image ? (
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : null}
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(90deg, rgba(13,34,84,.78) 0%, rgba(13,34,84,.5) 40%, rgba(13,34,84,.12) 100%)' }}
      />
      <div className="relative flex h-full flex-col justify-center px-5 sm:px-7">
        <p className="text-xl font-bold text-white drop-shadow sm:text-2xl">{name}</p>
        <p className="mt-1 text-[11px] font-medium text-white/80">Home / {group} / {name}</p>
      </div>
      {!video && !image && (
        <span className="absolute bottom-2 right-3 text-[10px] text-white/50">Website default files will be used</span>
      )}
    </div>
  );
}

function ResetButton({ onClick, children, del = false }) {
  const Icon = del ? Trash2 : RotateCcw;
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-brand/30 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand-soft"
    >
      <Icon className="h-3.5 w-3.5" /> {children}
    </button>
  );
}

export default function BannerForm({ open, banner, onClose, onSaved }) {
  const [videoFile, setVideoFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [resetVideo, setResetVideo] = useState(false);
  const [resetImage, setResetImage] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [progress, setProgress] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!open || !banner) return;
    setVideoFile(null);
    setImageFile(null);
    setResetVideo(false);
    setResetImage(false);
    setShowVideo(banner.showVideo !== false);
    setProgress(null);
  }, [open, banner]);

  // object URLs for the live preview
  useEffect(() => {
    if (!videoFile) {
      setVideoPreview('');
      return undefined;
    }
    const u = URL.createObjectURL(videoFile);
    setVideoPreview(u);
    return () => URL.revokeObjectURL(u);
  }, [videoFile]);
  useEffect(() => {
    if (!imageFile) {
      setImagePreview('');
      return undefined;
    }
    const u = URL.createObjectURL(imageFile);
    setImagePreview(u);
    return () => URL.revokeObjectURL(u);
  }, [imageFile]);

  if (!banner) return null;
  const busy = progress !== null;

  // what is in use right now (saved custom file, else the website default)
  const savedVideo = banner.video && !resetVideo ? banner.video : '';
  const savedImage = banner.image && !resetImage ? banner.image : '';
  const shownVideo = videoPreview || savedVideo || defaultFile(banner.page, 'video');
  const shownImage = imagePreview || savedImage || defaultFile(banner.page, 'image');

  const submit = async (ev) => {
    ev.preventDefault();
    const uploaded = []; // new Cloudinary files, removed again if saving fails
    try {
      let video;
      if (videoFile) {
        setProgress({ label: 'Uploading video', pct: 0 });
        video = await uploadToCloudinary(videoFile, {
          target: 'banners',
          resourceType: 'video',
          onProgress: (pct) => setProgress({ label: 'Uploading video', pct }),
        });
        uploaded.push(video);
      }
      let image;
      if (imageFile) {
        setProgress({ label: 'Uploading image', pct: 0 });
        image = await uploadToCloudinary(imageFile, {
          target: 'banners',
          resourceType: 'image',
          onProgress: (pct) => setProgress({ label: 'Uploading image', pct }),
        });
        uploaded.push(image);
      }

      setProgress({ label: 'Saving', pct: 100 });
      const body = { showVideo };
      if (video) Object.assign(body, { video: video.url, videoPublicId: video.publicId });
      else if (resetVideo) body.video = '';
      if (image) Object.assign(body, { image: image.url, imagePublicId: image.publicId });
      else if (resetImage) body.image = '';

      const res = await api.put(`/banners/${banner.page}`, body);
      toast.success(`${banner.name} banner updated`);
      onSaved(res.data);
      onClose();
    } catch (err) {
      uploaded.forEach(discardUpload);
      toast.error(err.response ? errMsg(err, 'Could not save banner') : err.message);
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
      title={`${banner.name} – Page Banner`}
      subtitle="Top banner of the page. Leave a field empty to keep the website's own default file."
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
          <button type="submit" form="banner-form" className="btn-primary" disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />}
            {busy ? `${progress.label}…` : <>Save<span className="hidden sm:inline"> Banner</span></>}
          </button>
        </>
      }
    >
      <form id="banner-form" onSubmit={submit} className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
        <div className="space-y-5">
          <div>
            <span className="label">
              Banner video <span className="block font-normal text-slate-400 sm:inline">(plays in the background)</span>
            </span>
            <FileDrop
              kind="video"
              file={videoFile}
              current={savedVideo}
              onFile={(f) => {
                setVideoFile(f);
                setResetVideo(false);
              }}
              maxMB={MAX_VIDEO_MB}
              hint={`MP4 / WebM · up to ${MAX_VIDEO_MB} MB · 1920×1080, 10–20 sec, no sound needed`}
            />
            {videoFile ? (
              <ResetButton onClick={() => setVideoFile(null)}>Cancel new video</ResetButton>
            ) : savedVideo ? (
              <ResetButton del onClick={() => setResetVideo(true)}>Delete video (use website default)</ResetButton>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                {banner.video ? (
                  <>
                    Video will be deleted when you save.{' '}
                    <button type="button" onClick={() => setResetVideo(false)} className="font-semibold text-navy hover:underline">Undo</button>
                  </>
                ) : (
                  'Website default video is in use.'
                )}
              </p>
            )}
          </div>

          <div>
            <span className="label">
              Banner image <span className="block font-normal text-slate-400 sm:inline">(shown while the video loads, or alone)</span>
            </span>
            <FileDrop
              kind="image"
              file={imageFile}
              current={savedImage}
              onFile={(f) => {
                setImageFile(f);
                setResetImage(false);
              }}
              maxMB={MAX_IMAGE_MB}
              hint={`JPG / PNG / WebP · up to ${MAX_IMAGE_MB} MB · 1920×800 recommended`}
            />
            {imageFile ? (
              <ResetButton onClick={() => setImageFile(null)}>Cancel new image</ResetButton>
            ) : savedImage ? (
              <ResetButton del onClick={() => setResetImage(true)}>Delete image (use website default)</ResetButton>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                {banner.image ? (
                  <>
                    Image will be deleted when you save.{' '}
                    <button type="button" onClick={() => setResetImage(false)} className="font-semibold text-navy hover:underline">Undo</button>
                  </>
                ) : (
                  'Website default image is in use.'
                )}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-5 border-t border-slate-100 pt-6 lg:border-0 lg:pt-0">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-heading">Play video</span>
              <span className="block text-xs text-slate-400">Turn off to show only the image</span>
            </span>
            <Toggle checked={showVideo} onChange={setShowVideo} label="Play video" />
          </label>

          <div>
            <span className="label">Live preview</span>
            <Preview name={banner.name} group={banner.group} video={shownVideo} image={shownImage} showVideo={showVideo} />
          </div>
        </div>
      </form>
    </Modal>
  );
}
