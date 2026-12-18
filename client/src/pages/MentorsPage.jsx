import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sendConnectionRequest } from "../api/studentMentorApi";
import { useMentors } from "../hooks/useMentors";
import { useMyConnections } from "../hooks/useMyConnections";
import { useMyProfile } from "../hooks/useMyProfile";
import CardGrid from "../components/CardGrid";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import Modal from "../components/Modal";
import SuccessMessage from "../components/SuccessMessage";

const MAX_MESSAGE_LENGTH = 300;

function shortenBio(text, maxLength = 120) {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

function MentorsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedMentor, setSelectedMentor] = useState(null);
  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const mentorsQuery = useMentors();
  const connectionsQuery = useMyConnections();
  const profileQuery = useMyProfile();

  const mentors = mentorsQuery.data ?? [];
  const connections = connectionsQuery.data ?? [];
  const profile = profileQuery.data;

  const connectionStatusByMentorId = new Map();
  for (const conn of connections) {
    if (conn.mentor?._id) {
      connectionStatusByMentorId.set(conn.mentor._id, conn.status);
    }
  }

  const connectMutation = useMutation({
    mutationFn: sendConnectionRequest,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["connections", "me"] });
      setSuccessMessage(response.message || "Connection request sent!");
      setSelectedMentor(null);
      setMessage("");
    },
  });

  function handleOpenConnect(mentor) {
    setSuccessMessage("");

    if (!profileQuery.isPending && !profile?.whatsapp) {
      navigate("/profile", {
        state: {
          message:
            "Please complete your profile (including your 10-digit WhatsApp number) before connecting with a mentor.",
        },
      });
      return;
    }

    connectMutation.reset();
    setMessage("");
    setSelectedMentor(mentor);
  }

  function handleSendRequest(event) {
    event.preventDefault();
    if (!selectedMentor?.user?._id) return;

    connectMutation.mutate({
      mentorId: selectedMentor.user._id,
      message: message.trim(),
    });
  }

  function renderActionButton(mentor) {
    const status = connectionStatusByMentorId.get(mentor.user?._id);

    if (status === "pending") {
      return (
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-btn border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800"
        >
          Requested
        </button>
      );
    }

    if (status === "accepted") {
      return (
        <Link
          to="/connections"
          className="block w-full rounded-btn border border-green-300 bg-green-50 px-4 py-2 text-center text-sm font-semibold text-green-800 hover:bg-green-100"
        >
          Connected
        </Link>
      );
    }

    if (status === "declined") {
      return (
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-btn border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500"
        >
          Declined
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleOpenConnect(mentor)}
        className="w-full rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
      >
        Connect
      </button>
    );
  }

  const isLoading = mentorsQuery.isPending || connectionsQuery.isPending;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Mentors
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Connect with approved mentors for exam guidance and support.
          </p>
        </div>

        <Link
          to="/connections"
          className="rounded-btn border border-slate-300 bg-surface px-4 py-2 text-center text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
        >
          My Connections ({connections.length})
        </Link>
      </div>

      <SuccessMessage message={successMessage} />

      {isLoading ? (
        <Loader label="Loading mentors..." />
      ) : mentorsQuery.isError || connectionsQuery.isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              mentorsQuery.error?.response?.data?.message ||
              connectionsQuery.error?.response?.data?.message ||
              "Unable to load mentors."
            }
          />
          <button
            type="button"
            onClick={() => {
              mentorsQuery.refetch();
              connectionsQuery.refetch();
            }}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : mentors.length === 0 ? (
        <EmptyState
          title="No mentors available yet"
          message="Approved mentors will appear here once their profiles are ready."
        />
      ) : (
        <CardGrid>
          {mentors.map((mentor) => (
            <article
              key={mentor._id}
              className="flex flex-col justify-between rounded-card border border-slate-200 bg-surface p-5"
            >
              <div>
                <div className="flex items-center gap-3">
                  {mentor.photo?.url ? (
                    <img
                      src={mentor.photo.url}
                      alt={mentor.user?.name || "Mentor"}
                      className="h-14 w-14 rounded-full border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-slate-700">
                      {mentor.user?.name?.charAt(0)?.toUpperCase() || "M"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-slate-900">
                      {mentor.user?.name}
                    </h2>
                    {mentor.college && (
                      <p className="truncate text-sm text-slate-600">
                        {mentor.college}
                      </p>
                    )}
                  </div>
                </div>

                {mentor.achievement && (
                  <p className="mt-3 text-sm font-medium text-primary">
                    {mentor.achievement}
                  </p>
                )}

                {mentor.bio && (
                  <p className="mt-2 text-sm text-slate-600">
                    {shortenBio(mentor.bio)}
                  </p>
                )}
              </div>

              <div className="mt-5">{renderActionButton(mentor)}</div>
            </article>
          ))}
        </CardGrid>
      )}

      {selectedMentor && (
        <Modal
          title={`Connect with ${selectedMentor.user?.name}`}
          onClose={() => {
            if (connectMutation.isPending) return;
            connectMutation.reset();
            setSelectedMentor(null);
          }}
        >
          <form onSubmit={handleSendRequest} className="space-y-4">
            <label className="block text-sm font-medium text-slate-800">
              Message (optional)
              <textarea
                rows={4}
                maxLength={MAX_MESSAGE_LENGTH}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Introduce yourself or mention what help you are looking for..."
                className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
              />
            </label>

            <p className="text-right text-xs text-slate-500">
              {message.length} / {MAX_MESSAGE_LENGTH}
            </p>

            {connectMutation.isError && (
              <ErrorMessage
                message={
                  connectMutation.error.response?.data?.message ||
                  "Unable to send connection request."
                }
              />
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={connectMutation.isPending}
                onClick={() => {
                  connectMutation.reset();
                  setSelectedMentor(null);
                }}
                className="rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={connectMutation.isPending}
                className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {connectMutation.isPending ? "Sending..." : "Send Request"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default MentorsPage;
