import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { saveMyProfile } from "../api/studentMentorApi";
import { useMyProfile } from "../hooks/useMyProfile";
import ErrorMessage from "../components/ErrorMessage";
import Loader from "../components/Loader";
import SuccessMessage from "../components/SuccessMessage";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function StudentProfilePage() {
  const { user } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();

  const { data: profile, isPending, isError, error, refetch } = useMyProfile();

  const [prevProfile, setPrevProfile] = useState(undefined);
  const [formValues, setFormValues] = useState({
    bio: "",
    college: "",
    whatsapp: "",
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (profile !== prevProfile) {
    setPrevProfile(profile);
    if (profile) {
      setFormValues({
        bio: profile.bio || "",
        college: profile.college || "",
        whatsapp: profile.whatsapp || "",
      });
    }
  }

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const saveMutation = useMutation({
    mutationFn: saveMyProfile,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["studentProfile", "me"] });
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("");
      setSuccessMessage(
        response.message || "Student profile saved successfully."
      );
    },
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setSuccessMessage("");
    setFormValues((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setSuccessMessage("");
    setFileError("");

    if (!file) {
      setSelectedFile(null);
      setPreviewUrl("");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("Only JPG, PNG, WEBP, and AVIF images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("Photo must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage("");
    saveMutation.reset();

    if (fileError) return;

    const formData = new FormData();
    formData.append("bio", formValues.bio.trim());
    formData.append("college", formValues.college.trim());
    formData.append("whatsapp", formValues.whatsapp.trim());

    if (selectedFile) {
      formData.append("profileImage", selectedFile);
    }

    saveMutation.mutate(formData);
  }

  const displayedPhoto = previewUrl || profile?.photo?.url || "";
  const redirectNotice = location.state?.message || "";
  const isIncomplete = !isPending && !profile?.whatsapp;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user?.name} ({user?.email})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/connections"
            className="rounded-btn border border-slate-300 bg-surface px-4 py-2 text-sm font-medium text-slate-700 hover:border-primary hover:text-primary"
          >
            My Connections
          </Link>
          <Link
            to="/mentors"
            className="rounded-btn bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Browse Mentors
          </Link>
        </div>
      </div>

      {(redirectNotice || isIncomplete) && (
        <div
          className="mb-6 rounded-card border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          role="status"
        >
          {redirectNotice ||
            "Complete your profile with a 10-digit WhatsApp number before sending mentor connection requests."}
        </div>
      )}

      {isPending ? (
        <Loader label="Loading profile..." />
      ) : isError ? (
        <div className="rounded-card border border-red-200 bg-surface p-4">
          <ErrorMessage
            message={
              error.response?.data?.message || "Unable to load your profile."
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
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-card border border-slate-200 bg-surface p-6"
        >
          <SuccessMessage message={successMessage} />

          {/* Photo upload + preview */}
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {displayedPhoto ? (
              <img
                src={displayedPhoto}
                alt={user?.name || "Profile photo"}
                className="h-20 w-20 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-700">
                {user?.name?.charAt(0)?.toUpperCase() || "S"}
              </div>
            )}

            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-800">
                Profile Photo (optional, max 5 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileChange}
                  className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-btn file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:border-primary"
                />
              </label>
              <ErrorMessage message={fileError} />
            </div>
          </div>

          <label className="block text-sm font-medium text-slate-800">
            WhatsApp Number (10 digits, required)
            <input
              type="tel"
              name="whatsapp"
              value={formValues.whatsapp}
              onChange={handleChange}
              placeholder="e.g. 9812345678"
              pattern="\d{10}"
              required
              className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            College / School (optional)
            <input
              type="text"
              name="college"
              value={formValues.college}
              onChange={handleChange}
              placeholder="Your current college or school"
              className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            Bio (optional)
            <textarea
              name="bio"
              rows={3}
              value={formValues.bio}
              onChange={handleChange}
              placeholder="Share your exam goals or subjects you need help with"
              className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
            />
          </label>

          {saveMutation.isError && (
            <ErrorMessage
              message={
                saveMutation.error.response?.data?.message ||
                "Unable to save your profile."
              }
            />
          )}

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-btn bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveMutation.isPending ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </div>
  );
}

export default StudentProfilePage;
