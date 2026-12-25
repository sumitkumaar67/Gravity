import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../components/BrandLogo";
import ErrorMessage from "../components/ErrorMessage";

function RegisterPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [exam, setExam] = useState("Jee");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    const formData = { name, email, password, role };

    if (role === "student") {
      formData.exam = exam;
    }

    try {
      await register(formData);

      const message =
        role === "mentor"
          ? "Registration successful. Your mentor account needs admin approval before you can log in."
          : "Registration successful. Please log in.";

      navigate("/login", { replace: true, state: { message } });
    } catch (err) {
      setError(err.response?.data?.message || "Sorry, unable to register.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-card border border-slate-200 bg-surface p-6 shadow-sm">
        <div className="mb-5 flex justify-center">
          <BrandLogo size="md" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Join Gravity as a student or mentor.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-slate-800">
            Name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength="2"
              required
              className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <label className="block text-sm font-medium text-slate-800">
            Role
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="mt-1.5 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
            >
              <option value="student">Student</option>
              <option value="mentor">Mentor</option>
            </select>
          </label>

          {role === "student" && (
            <label className="block text-sm font-medium text-slate-800">
              Exam
              <select
                value={exam}
                onChange={(event) => setExam(event.target.value)}
                className="mt-1.5 w-full rounded-btn border border-slate-300 bg-surface px-3 py-2 text-sm text-slate-900"
              >
                <option value="Jee">IIT JEE</option>
                <option value="Ioe">IOE</option>
                <option value="Cee">CEE</option>
                <option value="Neet">NEET</option>
                <option value="Compex">Compex</option>
                <option value="All">All</option>
                <option value="None">None</option>
              </select>
            </label>
          )}

          <label className="block text-sm font-medium text-slate-800">
            Password (at least 8 characters)
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength="8"
              required
              className="mt-1.5 w-full rounded-btn border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </label>

          <ErrorMessage message={error} />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-btn bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
          >
            {isSubmitting ? "Signing up..." : "Sign up"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
