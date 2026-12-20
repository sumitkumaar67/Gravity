import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  acceptConnectionRequest,
  declineConnectionRequest,
} from "../../api/mentorApi";
import { useMentorRequests } from "../../hooks/useMentorRequests";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";

const STATUS_BADGE = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  accepted: "border-green-200 bg-green-50 text-green-800",
  declined: "border-slate-200 bg-slate-100 text-slate-600",
};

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
      setSuccessMessage(response.message || "Request accepted.");
    },
  });

  const declineMutation = useMutation({
    mutationFn: declineConnectionRequest,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["mentorRequests"] });
      setSuccessMessage(response.message || "Request declined.");
    },
  });

  const isUpdating = acceptMutation.isPending || declineMutation.isPending;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Incoming Requests</h2>
        <p className="mt-1 text-sm text-slate-600">
          Review connection requests from students.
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
        <div className="flex flex-col gap-4">
          {requests.map((req) => {
            const student = req.student || {};

            return (
              <article
                key={req._id}
                className="rounded-card border border-slate-200 bg-surface p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {student.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {student.exam && student.exam !== "None"
                        ? `Exam: ${student.exam}`
                        : "Exam: Not specified"}
                      {student.whatsapp ? ` · WhatsApp: ${student.whatsapp}` : ""}
                    </p>
                  </div>

                  <span
                    className={`self-start rounded-full border px-3 py-1 text-xs font-semibold capitalize sm:self-center ${
                      STATUS_BADGE[req.status] || STATUS_BADGE.pending
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {req.message && (
                  <p className="mt-3 text-sm text-slate-700">
                    &ldquo;{req.message}&rdquo;
                  </p>
                )}

                {req.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => {
                        setSuccessMessage("");
                        acceptMutation.mutate(req._id);
                      }}
                      className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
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
                      className="rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-red-300 hover:text-red-600 disabled:opacity-60"
                    >
                      Decline
                    </button>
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

export default MentorRequestsTab;
