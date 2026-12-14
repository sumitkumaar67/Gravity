import Loader from "./Loader";
import ErrorMessage from "./ErrorMessage";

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
}) {
  return (
    <div className="content-panel">
      <div className="content-header">
        <h2>{title}</h2>
        <button type="button" onClick={onAdd}>
          {addLabel}
        </button>
      </div>

      {isLoading ? (
        <Loader />
      ) : errorMessage ? (
        <ErrorMessage message={errorMessage} />
      ) : items.length === 0 ? (
        <p className="empty-state">{emptyMessage}</p>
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
                      rel="noreferrer"
                      className="content-link"
                    >
                      {link}
                    </a>
                  )}
                </div>

                <div className="content-actions">
                  <button type="button" onClick={() => onEdit(item)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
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
