import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveMentor, removeMentor } from "../../api/adminManageApi";
import {
  useApprovedMentors,
  usePendingMentors,
} from "../../hooks/useAdminMentors";
import ConfirmDialog from "../../components/ConfirmDialog";
import EmptyState from "../../components/EmptyState";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";
import Tabs from "../../components/Tabs";

function AdminMentorsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("pending");
  const [successMessage, setSuccessMessage] = useState("");
  const [mentorToRemove, setMentorToRemove] = useState(null);

  const pendingQuery = usePendingMentors();
  const approvedQuery = useApprovedMentors();

  const approveMutation = useMutation({
    mutationFn: approveMentor,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminMentors"] });
      queryClient.invalidateQueries({ queryKey: ["mentors"] });
      setSuccessMessage("Mentor approved successfully.");
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeMentor,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["adminMentors"] });
      queryClient.invalidateQueries({ queryKey: ["mentors"] });
      setSuccessMessage(response.message || "Mentor removed successfully.");
      setMentorToRemove(null);
    },
  });

  const pendingMentors = pendingQuery.data ?? [];
  const approvedMentors = approvedQuery.data ?? [];

  const tabs = [
    { id: "pending", label: "Pending", count: pendingMentors.length },
    { id: "approved", label: "Approved", count: approvedMentors.length },
  ];

  const currentQuery = activeTab === "pending" ? pendingQuery : approvedQuery;
  const mentors = activeTab === "pending" ? pendingMentors : approvedMentors;

  return (
    <section className="content-manager">
      <h1>Mentors</h1>

      <SuccessMessage message={successMessage} />

      {approveMutation.isError && (
        <ErrorMessage
          message={
            approveMutation.error.response?.data?.message ||
            "Unable to approve mentor."
          }
        />
      )}

      <div className="mb-5">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {currentQuery.isPending ? (
        <Loader label="Loading mentors..." />
      ) : currentQuery.isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              currentQuery.error.response?.data?.message ||
              "Unable to load mentors."
            }
          />
          <button
            type="button"
            onClick={() => currentQuery.refetch()}
            className="mt-2 rounded-btn border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            Retry
          </button>
        </div>
      ) : mentors.length === 0 ? (
        <EmptyState
          title={
            activeTab === "pending"
              ? "No pending mentor requests"
              : "No approved mentors yet"
          }
          message={
            activeTab === "pending"
              ? "New mentor sign-ups awaiting approval will show up here."
              : "Approve pending mentors to see them here."
          }
        />
      ) : (
        <ul className="content-list">
          {mentors.map((mentor) => (
            <li key={mentor._id} className="content-item">
              <div className="content-item-info">
                <strong>{mentor.name}</strong>
                <p className="content-subtitle">
                  {mentor.email}
                  {mentor.exam && mentor.exam !== "None"
                    ? ` · Exam: ${mentor.exam}`
                    : ""}
                </p>
              </div>

              <div className="content-actions">
                {activeTab === "pending" ? (
                  <button
                    type="button"
                    disabled={approveMutation.isPending}
                    onClick={() => {
                      setSuccessMessage("");
                      approveMutation.reset();
                      approveMutation.mutate(mentor._id);
                    }}
                    className="rounded-btn bg-primary px-4 py-1.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
                  >
                    {approveMutation.isPending ? "Approving..." : "Approve"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="danger-btn rounded-btn border border-red-200 px-3 py-1.5 text-sm font-medium"
                    onClick={() => {
                      setSuccessMessage("");
                      removeMutation.reset();
                      setMentorToRemove(mentor);
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {mentorToRemove && (
        <ConfirmDialog
          title="Remove mentor"
          message={`Are you sure you want to remove "${mentorToRemove.name}"? This also deletes their mentor profile and connections.`}
          errorMessage={
            removeMutation.isError
              ? removeMutation.error.response?.data?.message ||
                "Unable to remove mentor."
              : ""
          }
          isDeleting={removeMutation.isPending}
          onConfirm={() => removeMutation.mutate(mentorToRemove._id)}
          onCancel={() => {
            removeMutation.reset();
            setMentorToRemove(null);
          }}
        />
      )}
    </section>
  );
}

export default AdminMentorsPage;
