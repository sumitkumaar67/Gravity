import { Link } from "react-router-dom";
import { useMyConnections } from "../hooks/useMyConnections";
import CardGrid from "../components/CardGrid";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import ProfileCard from "../components/profileCard";

function ConnectionsPage() {
  const {
    data: connections = [],
    isPending,
    isError,
    error,
    refetch,
  } = useMyConnections(true);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            My Connections
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your mentor requests and reach connected mentors via their
            shared links.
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
        <CardGrid>
          {connections.map((conn) => {
            const mentor = conn.mentor || {};
            const isConnected = conn.status === "accepted";

            return (
              <ProfileCard
                key={conn._id}
                variant="mentor"
                name={mentor.name}
                photoUrl={mentor.photo?.url}
                college={mentor.college}
                achievement={mentor.achievement}
                bio={mentor.bio}
                message={conn.message}
                status={conn.status}
                isConnected={isConnected}
                contacts={
                  isConnected
                    ? {
                        linkedin: mentor.linkedin,
                        instaHandle: mentor.instaHandle,
                        facebook: mentor.facebook,
                        whatsapp: mentor.whatsapp,
                        email: mentor.contactEmail,
                      }
                    : {}
                }
              />
            );
          })}
        </CardGrid>
      )}
    </div>
  );
}

export default ConnectionsPage;
