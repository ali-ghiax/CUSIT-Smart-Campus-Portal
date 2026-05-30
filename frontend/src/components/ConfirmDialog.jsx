import Modal from './Modal';

const ConfirmDialog = ({ open, title = 'Confirm action', message, confirmLabel = 'Confirm', onConfirm, onClose }) => (
  <Modal open={open} onClose={onClose} title={title} size="max-w-md">
    <p className="text-sm leading-6 text-slate-600">{message}</p>
    <div className="mt-6 flex justify-end gap-3">
      <button type="button" className="btn-secondary" onClick={onClose}>
        Cancel
      </button>
      <button type="button" className="btn-danger" onClick={onConfirm}>
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
