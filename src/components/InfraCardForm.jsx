import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import { MAX_IMAGE_MB, discardUpload, uploadToCloudinary } from '../api/cloudinary.js';
import InfraIcon, { ICON_KEYS, ICON_LABELS } from '../utils/infraIcons.jsx';
import Modal from './Modal.jsx';
import FileDrop from './FileDrop.jsx';
import Toggle from './Toggle.jsx';
import Spinner from './Spinner.jsx';

const EMPTY = { name: '', link: '', icon: 'factory', isActive: true };

export default function InfraCardForm({ open, card, onClose, onSaved }) {
  const isEdit = Boolean(card);
  const [form, setForm] = useState(EMPTY);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!image) {
      setImagePreview('');
      return undefined;
    }
    const u = URL.createObjectURL(image);
    setImagePreview(u);
    return () => URL.revokeObjectURL(u);
  }, [image]);

  useEffect(() => {
    if (!open) return;
    setForm(card ? { name: card.name, link: card.link || '', icon: card.icon || 'factory', isActive: card.isActive } : EMPTY);
    setImage(null);
    setErrors({});
  }, [open, card]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!image && !card?.image) e.image = 'Please upload an image';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    let uploaded;
    try {
      // 1. new image -> straight to Cloudinary
      if (image) {
        setProgress(0);
        uploaded = await uploadToCloudinary(image, { target: 'infrastructure', resourceType: 'image', onProgress: setProgress });
      }
      // 2. save card (JSON) in our backend
      const body = { name: form.name.trim(), link: form.link.trim(), icon: form.icon, isActive: form.isActive };
      if (uploaded) Object.assign(body, { image: uploaded.url, imagePublicId: uploaded.publicId });

      const res = isEdit ? await api.put(`/infrastructure/cards/${card._id}`, body) : await api.post('/infrastructure/cards', body);
      toast.success(isEdit ? 'Card updated' : 'Card added');
      onSaved(res.data);
      onClose();
    } catch (err) {
      discardUpload(uploaded);
      toast.error(err.response ? errMsg(err, 'Could not save card') : err.message);
    } finally {
      setSaving(false);
      setProgress(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      busy={saving}
      size="max-w-3xl"
      title={<>{isEdit ? 'Edit' : 'Add'}<span className="hidden sm:inline"> Infrastructure</span> Card</>}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="infra-form" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            {saving ? (progress !== null && progress < 100 ? `Uploading ${progress}%` : 'Saving…') : isEdit ? <>Save<span className="hidden sm:inline"> Changes</span></> : 'Add Card'}
          </button>
        </>
      }
    >
      <form id="infra-form" onSubmit={submit} className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2">
        <div className="space-y-5">
          <div>
            <label className="label">Name *</label>
            <input className={`input ${errors.name ? 'input-error' : ''}`} placeholder="Press Shop" value={form.name} onChange={set('name')} />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div>
            <label className="label">Link <span className="block font-normal text-slate-400 sm:inline">(page that opens on click)</span></label>
            <input className="input" placeholder="press-shop.html" value={form.link} onChange={set('link')} />
          </div>
          <div>
            <span className="label">Icon</span>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {ICON_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  title={ICON_LABELS[k]}
                  onClick={() => setForm((f) => ({ ...f, icon: k }))}
                  className={`flex aspect-square min-w-0 items-center justify-center rounded-lg border-2 sm:rounded-xl transition ${
                    form.icon === k ? 'border-brand bg-brand-soft text-brand' : 'border-slate-200 text-heading hover:border-slate-300'
                  }`}
                >
                  <InfraIcon name={k} className="h-6 w-6 sm:h-7 sm:w-7" />
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-slate-400">Selected: {ICON_LABELS[form.icon]}</p>
          </div>
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <span className="text-sm font-semibold text-heading">Show on website</span>
            <Toggle checked={form.isActive} onChange={(v) => setForm((f) => ({ ...f, isActive: v }))} label="Show on website" />
          </label>
        </div>

        <div className="space-y-5 border-t border-slate-100 pt-6 md:border-0 md:pt-0">
          <div>
            <span className="label">Image *</span>
            <FileDrop
              kind="image"
              aspect="aspect-[16/10]"
              file={image}
              current={card?.image || ''}
              onFile={(f) => {
                setImage(f);
                setErrors((er) => ({ ...er, image: undefined }));
              }}
              error={errors.image}
              maxMB={MAX_IMAGE_MB}
              hint={`JPG / PNG / WebP · up to ${MAX_IMAGE_MB} MB · landscape 1200×750`}
            />
          </div>

          {/* card preview, same look as the website */}
          <div>
            <span className="label">Preview</span>
            <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl bg-white shadow-[0_20px_40px_-26px_rgba(19,40,90,.55)] ring-1 ring-heading/5">
              <div className="aspect-[16/10] bg-slate-100">
                {(imagePreview || card?.image) && (
                  <img src={imagePreview || card.image} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex items-center gap-3 px-4 py-3.5">
                <InfraIcon name={form.icon} className="h-9 w-9 shrink-0 text-brand" />
                <span className="min-w-0 break-words font-bold leading-tight text-heading">{form.name || 'Card name'}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}
