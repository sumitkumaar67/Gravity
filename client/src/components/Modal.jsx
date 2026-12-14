function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close modal">
          ×
        </button>

        <h2>{title}</h2>

        {children}
      </section>
    </div>
  );
}

export default Modal;
