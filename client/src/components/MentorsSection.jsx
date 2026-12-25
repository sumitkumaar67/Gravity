import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../hooks/useAuth";
import { sendConnectionRequest } from "../api/studentMentorApi";
import { useMentors } from "../hooks/useMentors";
import { useMyConnections } from "../hooks/useMyConnections";
import { useMyProfile } from "../hooks/useMyProfile";
import EmptyState from "./EmptyState";
import ErrorMessage from "./ErrorMessage";
import Loader from "./Loader";
import Modal from "./Modal";
import ProfileCard from "./profileCard";
import SuccessMessage from "./SuccessMessage";

const MAX_MESSAGE_LENGTH = 300;

function MentorsSection({ showConnectionsLink = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedExam, setSelectedExam] = useState("All");
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isStudent = user?.role === "student";
  const mentorsQuery = useMentors(Boolean(user));
  const connectionsQuery = useMyConnections(isStudent);
  const profileQuery = useMyProfile(isStudent);

  const mentors = mentorsQuery.data;
  const connections = useMemo(
    () => (isStudent ? connectionsQuery.data ?? [] : []),
    [isStudent, connectionsQuery.data]
  );
  const profile = isStudent ? profileQuery.data : null;

  const examFilters = useMemo(() => {
    const items = mentors ?? [];
    const uniqueExams = new Set();
    for (const mentor of items) {
      const exam = mentor.user?.exam;
      if (exam && exam !== "None") {
        uniqueExams.add(exam);
      }
    }
    return ["All", ...Array.from(uniqueExams)];
  }, [mentors]);

  const filteredMentors = useMemo(() => {
    const items = mentors ?? [];
    if (selectedExam === "All") return items;
    return items.filter((mentor) => mentor.user?.exam === selectedExam);
  }, [mentors, selectedExam]);

  const connectionByMentorId = useMemo(() => {
    const map = new Map();
    for (const conn of connections) {
      if (conn.mentor?._id) {
        map.set(conn.mentor._id, conn);
      }
    }
    return map;
  }, [connections]);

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

    if (!user) {
      navigate("/login", {
        state: {
          message: "Please log in as a student to connect with a mentor.",
        },
      });
      return;
    }

    if (!isStudent) {
      return;
    }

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

  function renderActionButton(mentor, connection) {
    if (user && !isStudent) {
      return null;
    }

    const status = connection?.status;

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

  function handleSendRequest(event) {
    event.preventDefault();
    if (!selectedMentor?.user?._id) return;

    connectMutation.mutate({
      mentorId: selectedMentor.user._id,
      message: message.trim(),
    });
  }

  const isLoading =
    mentorsQuery.isPending || (isStudent && connectionsQuery.isPending);
  const hasError =
    mentorsQuery.isError || (isStudent && connectionsQuery.isError);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-900">Our mentors</h2>
        <p className="mt-2 text-sm text-slate-500">
          Verified seniors and top rankers guiding your preparation
        </p>

        {examFilters.length > 1 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {examFilters.map((exam) => {
              const isActive = selectedExam === exam;
              return (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setSelectedExam(exam)}
                  className={`rounded-btn px-4 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {exam}
                </button>
              );
            })}
          </div>
        )}

        {showConnectionsLink && isStudent && (
          <div className="mt-5">
            <Link
              to="/connections"
              className="inline-block rounded-btn border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
            >
              My Connections ({connections.length})
            </Link>
          </div>
        )}
      </div>

      <div className="mt-6">
        <SuccessMessage message={successMessage} />
      </div>

      {isLoading ? (
        <Loader label="Loading mentors..." />
      ) : hasError ? (
        <div className="mt-4 rounded-card border border-red-200 bg-surface p-4">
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
              if (isStudent) connectionsQuery.refetch();
            }}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : filteredMentors.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No mentors available yet"
            message="Approved mentors will appear here once their profiles are ready."
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredMentors.map((mentor) => {
            const connection = connectionByMentorId.get(mentor.user?._id);

            return (
              <ProfileCard
                key={mentor._id}
                variant="mentor"
                name={mentor.user?.name}
                photoUrl={mentor.photo?.url}
                college={mentor.college}
                isConnected={false}
                actions={renderActionButton(mentor, connection)}
              />
            );
          })}
        </div>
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
    </section>
  );
}

export default MentorsSection;
