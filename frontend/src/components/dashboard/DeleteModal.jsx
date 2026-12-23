import { useEffect, useRef } from "react";
import { Trash2, X, Link2, LoaderCircle } from "lucide-react";

function DeleteModal({ url, onClose, onConfirm, deleting, error }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (url && !dialog.open) {
      dialog.showModal();
    }

    if (!url && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [url]);

  const handleCancel = (event) => {
    event.preventDefault();

    if (!deleting) {
      onClose();
    }
  };

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current && !deleting) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      className="m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-border bg-surface p-0 text-primary shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {url && (
        <div className="p-6 sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10">
              <Trash2 size={23} className="text-red-500" />
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              aria-label="Close modal"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-secondary transition hover:bg-background hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <h2
            id="delete-modal-title"
            className="text-xl font-bold tracking-tight text-primary"
          >
            Delete this link?
          </h2>

          <p
            id="delete-modal-description"
            className="mt-3 text-sm leading-6 text-secondary"
          >
            This short link will stop working permanently. This action cannot be
            undone.
          </p>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-background p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-accent">
              <Link2 size={18} />
            </div>

            <div className="min-w-0">
              <p className="break-all text-sm font-semibold text-primary">
                {`${import.meta.env.VITE_BASE_URL}/${url.shortCode}`}
              </p>

              <p
                title={url.originalUrl}
                className="mt-1.5 truncate text-xs text-secondary"
              >
                {url.originalUrl}
              </p>

              <p className="mt-2 text-xs text-secondary">
                {(url.clickCount ?? 0).toLocaleString("en-IN")} clicks
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}

          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-primary transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => onConfirm(url)}
              disabled={deleting}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} />
                  Delete link
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default DeleteModal;
