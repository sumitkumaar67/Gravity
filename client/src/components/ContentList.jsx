import Loader from "./Loader";
import ErrorMessage from "./ErrorMessage";
import EmptyState from "./EmptyState";

function ContentList({
  title,
  addLabel,
  items,
  isLoading,
  errorMessage,
  emptyMessage,
  getTitle,
  getSubtitle,
  getLink,
  onAdd,
  onOpen,
  onEdit,
  onDelete,
  onRetry,
}) {
  return (
    <div className="content-panel">
      <div className="content-header">
        <h2>{title}</h2>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          {addLabel}
        </button>
      </div>

      {isLoading ? (
        <Loader />
      ) : errorMessage ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage message={errorMessage} />
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
            >
              Retry
            </button>
          )}
        </div>
      ) : items.length === 0 ? (
        <EmptyState title={emptyMessage} message="" />
      ) : (
        <ul className="content-list">
          {items.map((item) => {
            const itemTitle = getTitle(item);
            const subtitle = getSubtitle ? getSubtitle(item) : "";
            const link = getLink ? getLink(item) : "";

            return (
              <li key={item._id} className="content-item">
                <div className="content-item-info">
                  {onOpen ? (
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => onOpen(item)}
                    >
                      {itemTitle}
                    </button>
                  ) : (
                    <strong>{itemTitle}</strong>
                  )}

                  {subtitle && <p className="content-subtitle">{subtitle}</p>}

                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="content-link"
                    >
                      {link}
                    </a>
                  )}
                </div>

                <div className="content-actions">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="rounded-btn border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-btn rounded-btn border border-red-200 px-3 py-1.5 text-sm font-medium hover:bg-red-50"
                    onClick={() => onDelete(item)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default ContentList;
