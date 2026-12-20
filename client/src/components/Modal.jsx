import { useEffect } from "react";

function Modal({ title, children, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <section className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <button
          className="modal-close rounded-btn px-2 py-1 text-lg leading-none text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          type="button"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>

        <h2 className="mb-3 pr-8 text-lg font-bold text-slate-900">{title}</h2>

        {children}
      </section>
    </div>
  );
}

export default Modal;
