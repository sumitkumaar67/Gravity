import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../hooks/useAuth";
import { saveMentorProfile } from "../../api/mentorApi";
import { useMentorProfile } from "../../hooks/useMentorProfile";
import ErrorMessage from "../../components/ErrorMessage";
import Loader from "../../components/Loader";
import SuccessMessage from "../../components/SuccessMessage";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

const EMPTY_FORM = {
  college: "",
  achievement: "",
  bio: "",
  whatsappNumber: "",
  whatsappVisibility: "hidden",
  contactEmail: "",
  emailVisibility: "hidden",
  instaHandle: "",
  instaVisibility: "hidden",
  linkedinUrl: "",
  linkedinVisibility: "hidden",
  facebookUrl: "",
  facebookVisibility: "hidden",
};

function MentorProfileTab() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isPending, isError, error, refetch } =
    useMentorProfile();

  const [prevProfile, setPrevProfile] = useState(undefined);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (profile !== prevProfile) {
    setPrevProfile(profile);
    if (profile) {
      setFormValues({
        college: profile.college || "",
        achievement: profile.achievement || "",
        bio: profile.bio || "",
        whatsappNumber: profile.whatsapp?.number || "",
        whatsappVisibility: profile.whatsapp?.visibility || "hidden",
        contactEmail: profile.contactEmail?.email || "",
        emailVisibility: profile.contactEmail?.visibility || "hidden",
        instaHandle: profile.instaHandle?.handle || "",
        instaVisibility: profile.instaHandle?.visibility || "hidden",
        linkedinUrl: profile.linkedin?.url || "",
        linkedinVisibility: profile.linkedin?.visibility || "hidden",
        facebookUrl: profile.facebook?.url || "",
        facebookVisibility: profile.facebook?.visibility || "hidden",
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
    mutationFn: saveMentorProfile,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["mentorProfile", "me"] });
      queryClient.invalidateQueries({ queryKey: ["mentors"] });
      setSelectedFile(null);
      setPreviewUrl("");
      setFileError("");
      setSuccessMessage(
        response.message || "Mentor profile saved successfully."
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
    formData.append("college", formValues.college.trim());
    formData.append("achievement", formValues.achievement.trim());
    formData.append("bio", formValues.bio.trim());
    formData.append(
      "whatsapp",
      JSON.stringify({
        number: formValues.whatsappNumber.trim(),
        visibility: formValues.whatsappVisibility,
      })
    );
    formData.append(
      "contactEmail",
      JSON.stringify({
        email: formValues.contactEmail.trim(),
        visibility: formValues.emailVisibility,
      })
    );
    formData.append(
      "instaHandle",
      JSON.stringify({
        handle: formValues.instaHandle.trim(),
        visibility: formValues.instaVisibility,
      })
    );
    formData.append(
      "linkedin",
      JSON.stringify({
        url: formValues.linkedinUrl.trim(),
        visibility: formValues.linkedinVisibility,
      })
    );
    formData.append(
      "facebook",
      JSON.stringify({
        url: formValues.facebookUrl.trim(),
        visibility: formValues.facebookVisibility,
      })
    );

    if (selectedFile) {
      formData.append("profileImage", selectedFile);
    }

    saveMutation.mutate(formData);
  }

  if (isPending) {
    return <Loader label="Loading your profile..." />;
  }

  if (isError) {
    return (
      <div className="rounded-card border border-red-200 bg-surface p-4">
        <ErrorMessage
          message={
            error.response?.data?.message || "Unable to load mentor profile."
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
    );
  }

  const displayedPhoto = previewUrl || profile?.photo?.url || "";

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-card border border-slate-200 bg-surface p-6"
    >
      <div>
        <h2 className="text-xl font-bold text-slate-900">Mentor Profile</h2>
        <p className="mt-1 text-sm text-slate-600">
          Keep your public profile updated and choose which contact details
          connected students can see.
        </p>
      </div>

      <SuccessMessage message={successMessage} />

      {/* Photo */}
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        {displayedPhoto ? (
          <img
            src={displayedPhoto}
            alt={user?.name || "Mentor photo"}
            className="h-20 w-20 rounded-full border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 text-xl font-bold text-slate-700">
            {user?.name?.charAt(0)?.toUpperCase() || "M"}
          </div>
        )}

        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-800">
            Profile Photo (optional, max 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-btn file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700"
            />
          </label>
          <ErrorMessage message={fileError} />
        </div>
      </div>

      <label className="block text-sm font-medium text-slate-800">
        College (required)
        <input
          type="text"
          name="college"
          value={formValues.college}
          onChange={handleChange}
          placeholder="e.g. IOE Pulchowk / IIT Bombay"
          required
          className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
        />
      </label>

      <label className="block text-sm font-medium text-slate-800">
        Achievement
        <input
          type="text"
          name="achievement"
          value={formValues.achievement}
          onChange={handleChange}
          placeholder="e.g. AIR 1200 JEE Advanced / Pulchowk Rank 25"
          className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
        />
      </label>

      <label className="block text-sm font-medium text-slate-800">
        Bio
        <textarea
          name="bio"
          rows={3}
          value={formValues.bio}
          onChange={handleChange}
          placeholder="Tell students how you can help them prepare"
          className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-primary"
        />
      </label>

      {/* Contact fields with visibility */}
      <div className="space-y-4 border-t border-slate-200 pt-4">
        <h3 className="text-base font-semibold text-slate-900">
          Contact Details & Visibility
        </h3>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-800 sm:col-span-2">
            WhatsApp (10 digits)
            <input
              type="tel"
              name="whatsappNumber"
              value={formValues.whatsappNumber}
              onChange={handleChange}
              placeholder="9812345678"
              className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="block text-sm font-medium text-slate-800">
            Visibility
            <select
              name="whatsappVisibility"
              value={formValues.whatsappVisibility}
              onChange={handleChange}
              className="mt-1 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
              <option value="hidden">Hidden</option>
              <option value="connected">Connected students</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-800 sm:col-span-2">
            Contact Email
            <input
              type="email"
              name="contactEmail"
              value={formValues.contactEmail}
              onChange={handleChange}
              placeholder="mentor@example.com"
              className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="block text-sm font-medium text-slate-800">
            Visibility
            <select
              name="emailVisibility"
              value={formValues.emailVisibility}
              onChange={handleChange}
              className="mt-1 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
              <option value="hidden">Hidden</option>
              <option value="connected">Connected students</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-800 sm:col-span-2">
            Instagram Handle
            <input
              type="text"
              name="instaHandle"
              value={formValues.instaHandle}
              onChange={handleChange}
              placeholder="@username"
              className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="block text-sm font-medium text-slate-800">
            Visibility
            <select
              name="instaVisibility"
              value={formValues.instaVisibility}
              onChange={handleChange}
              className="mt-1 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
              <option value="hidden">Hidden</option>
              <option value="connected">Connected students</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-800 sm:col-span-2">
            LinkedIn URL (HTTPS)
            <input
              type="url"
              name="linkedinUrl"
              value={formValues.linkedinUrl}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/username"
              className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="block text-sm font-medium text-slate-800">
            Visibility
            <select
              name="linkedinVisibility"
              value={formValues.linkedinVisibility}
              onChange={handleChange}
              className="mt-1 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
              <option value="hidden">Hidden</option>
              <option value="connected">Connected students</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-medium text-slate-800 sm:col-span-2">
            Facebook URL (HTTPS)
            <input
              type="url"
              name="facebookUrl"
              value={formValues.facebookUrl}
              onChange={handleChange}
              placeholder="https://facebook.com/username"
              className="mt-1 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="block text-sm font-medium text-slate-800">
            Visibility
            <select
              name="facebookVisibility"
              value={formValues.facebookVisibility}
              onChange={handleChange}
              className="mt-1 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
              <option value="hidden">Hidden</option>
              <option value="connected">Connected students</option>
            </select>
          </label>
        </div>
      </div>

      {saveMutation.isError && (
        <ErrorMessage
          message={
            saveMutation.error.response?.data?.message ||
            "Unable to save mentor profile."
          }
        />
      )}

      <button
        type="submit"
        disabled={saveMutation.isPending}
        className="rounded-btn bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
      >
        {saveMutation.isPending ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}

export default MentorProfileTab;
