import { Link } from "react-router-dom";

function Breadcrumbs({ items }) {
  return (
    <nav
      className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-600"
      aria-label="Breadcrumb"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}

            {item.to && !isLast ? (
              <Link
                to={item.to}
                state={item.state}
                className="font-medium text-primary hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span
                className="font-semibold text-slate-900"
                aria-current={isLast ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export default Breadcrumbs;
