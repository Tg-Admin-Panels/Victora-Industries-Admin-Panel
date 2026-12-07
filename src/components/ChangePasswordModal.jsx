import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api/client.js';
import Modal from './Modal.jsx';
import Spinner from './Spinner.jsx';

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };

export default function ChangePasswordModal({ open, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const close = () => {
    setForm(EMPTY);
    setError('');
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword || !form.newPassword) return setError('All fields are required');
    if (form.newPassword.length < 6) return setError('New password must be at least 6 characters');
    if (form.newPassword !== form.confirm) return setError('New passwords do not match');
    setBusy(true);
    try {
      await api.put('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password updated');
      close();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label) => (
    <div>
      <label className="label">{label}</label>
      <input
        type="password"
        className="input"
        value={form[key]}
        onChange={(e) => {
          setForm((f) => ({ ...f, [key]: e.target.value }));
          setError('');
        }}
      />
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={close}
      busy={busy}
      title="Change Password"
      size="max-w-md"
      footer={
        <>
          <button className="btn-ghost" onClick={close} disabled={busy}>Cancel</button>
          <button className="btn-primary" form="pwd-form" type="submit" disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />} Update Password
          </button>
        </>
      }
    >
      <form id="pwd-form" onSubmit={submit} className="space-y-4">
        {field('currentPassword', 'Current Password')}
        {field('newPassword', 'New Password')}
        {field('confirm', 'Confirm New Password')}
        {error && <p className="field-error">{error}</p>}
      </form>
    </Modal>
  );
}
