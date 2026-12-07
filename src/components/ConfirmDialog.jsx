import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';
import Spinner from './Spinner.jsx';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = 'Delete', busy }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="max-w-md"
      busy={busy}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />} {confirmText}
          </button>
        </>
      }
    >
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <p className="pt-2 text-[15px] leading-relaxed text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}
