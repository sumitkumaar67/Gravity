import { Link } from "react-router-dom";
import { useMyConnections } from "../hooks/useMyConnections";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";

const STATUS_BADGE = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  accepted: "border-green-200 bg-green-50 text-green-800",
  declined: "border-slate-200 bg-slate-100 text-slate-600",
};

function getWhatsappLink(number) {
  const digits = String(number || "").replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

function getInstagramLink(handle) {
  const clean = String(handle || "").replace(/^@/, "").trim();
  return `https://instagram.com/${clean}`;
}

function ConnectionsPage() {
  const {
    data: connections = [],
    isPending,
    isError,
    error,
    refetch,
  } = useMyConnections();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            My Connections
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your mentor requests and view shared contact details once
            accepted.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/profile"
            className="rounded-btn border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            My Profile
          </Link>
          <Link
            to="/mentors"
            className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Browse Mentors
          </Link>
        </div>
      </div>

      {isPending ? (
        <Loader label="Loading your connections..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message ||
              "Unable to load your connections."
            }
          />
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : connections.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="No connection requests yet"
            message="Visit the mentors page to send your first connection request."
          />
          <div className="text-center">
            <Link
              to="/mentors"
              className="inline-block rounded-btn bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Browse Mentors
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {connections.map((conn) => {
            const mentor = conn.mentor || {};
            const hasContacts = Boolean(
              mentor.whatsapp ||
                mentor.contactEmail ||
                mentor.instaHandle ||
                mentor.linkedin
            );

            return (
              <article
                key={conn._id}
                className="rounded-card border border-slate-200 bg-surface p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    {mentor.photo?.url ? (
                      <img
                        src={mentor.photo.url}
                        alt={mentor.name || "Mentor"}
                        className="h-12 w-12 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 font-bold text-slate-700">
                        {mentor.name?.charAt(0)?.toUpperCase() || "M"}
                      </div>
                    )}

                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">
                        {mentor.name}
                      </h2>
                      {mentor.college && (
                        <p className="text-sm text-slate-600">
                          {mentor.college}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`self-start rounded-full border px-3 py-1 text-xs font-semibold capitalize sm:self-center ${
                      STATUS_BADGE[conn.status] || STATUS_BADGE.pending
                    }`}
                  >
                    {conn.status}
                  </span>
                </div>

                {conn.message && (
                  <p className="mt-3 text-sm text-slate-600">
                    Your note: &ldquo;{conn.message}&rdquo;
                  </p>
                )}

                {conn.status === "accepted" && (
                  <div className="mt-4 border-t border-slate-200 pt-3">
                    {hasContacts ? (
                      <div className="flex flex-wrap gap-3 text-sm">
                        {mentor.whatsapp && (
                          <a
                            href={getWhatsappLink(mentor.whatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-btn border border-green-300 bg-green-50 px-3 py-1.5 font-medium text-green-800 hover:bg-green-100"
                          >
                            WhatsApp: {mentor.whatsapp}
                          </a>
                        )}

                        {mentor.contactEmail && (
                          <a
                            href={`mailto:${mentor.contactEmail}`}
                            className="rounded-btn border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:border-primary hover:text-primary"
                          >
                            Email: {mentor.contactEmail}
                          </a>
                        )}

                        {mentor.instaHandle && (
                          <a
                            href={getInstagramLink(mentor.instaHandle)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-btn border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:border-primary hover:text-primary"
                          >
                            Instagram: {mentor.instaHandle}
                          </a>
                        )}

                        {mentor.linkedin && (
                          <a
                            href={mentor.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-btn border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:border-primary hover:text-primary"
                          >
                            LinkedIn
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        This mentor has kept their contact details private.
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ConnectionsPage;
