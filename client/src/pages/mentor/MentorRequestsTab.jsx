import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  acceptConnectionRequest,
  declineConnectionRequest,
} from "../../api/mentorApi";
import { useMentorRequests } from "../../hooks/useMentorRequests";
import CardGrid from "../../components/CardGrid";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import ProfileCard from "../../components/profileCard";
import SuccessMessage from "../../components/SuccessMessage";

function MentorRequestsTab() {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState("");
  const {
    data: requests = [],
    isPending,
    isError,
    error,
    refetch,
  } = useMentorRequests();

  const acceptMutation = useMutation({
    mutationFn: acceptConnectionRequest,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["mentorRequests"] });
      queryClient.invalidateQueries({ queryKey: ["connections", "me"] });
      setSuccessMessage(response.message || "Request accepted.");
    },
  });

  const declineMutation = useMutation({
    mutationFn: declineConnectionRequest,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["mentorRequests"] });
      queryClient.invalidateQueries({ queryKey: ["connections", "me"] });
      setSuccessMessage(response.message || "Request declined.");
    },
  });

  const isUpdating = acceptMutation.isPending || declineMutation.isPending;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Incoming Requests</h2>
        <p className="mt-1 text-sm text-slate-600">
          Review student details and accept or decline connection requests.
        </p>
      </div>

      <SuccessMessage message={successMessage} />

      {(acceptMutation.isError || declineMutation.isError) && (
        <ErrorMessage
          message={
            acceptMutation.error?.response?.data?.message ||
            declineMutation.error?.response?.data?.message ||
            "Unable to update connection request."
          }
        />
      )}

      {isPending ? (
        <Loader label="Loading requests..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message ||
              "Unable to load incoming requests."
            }
          />
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            Retry
          </button>
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          title="No requests yet"
          message="Connection requests sent by students will appear here."
        />
      ) : (
        <CardGrid>
          {requests.map((req) => {
            const student = req.student || {};

            return (
              <ProfileCard
                key={req._id}
                variant="student"
                name={student.name}
                photoUrl={student.photo?.url}
                exam={student.exam}
                college={student.college}
                bio={student.bio}
                message={req.message}
                status={req.status}
                contacts={{
                  whatsapp: student.whatsapp,
                  email: student.email,
                }}
                actions={
                  req.status === "pending" ? (
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => {
                          setSuccessMessage("");
                          acceptMutation.mutate(req._id);
                        }}
                        className="flex-1 rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
                      >
                        Accept
                      </button>

                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => {
                          setSuccessMessage("");
                          declineMutation.mutate(req._id);
                        }}
                        className="flex-1 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-red-300 hover:text-red-600 disabled:opacity-60"
                      >
                        Decline
                      </button>
                    </div>
                  ) : null
                }
              />
            );
          })}
        </CardGrid>
      )}
    </div>
  );
}

export default MentorRequestsTab;
