import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NoticeBox from "../components/NoticeBox";

function LandingPage() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-slate-200 bg-surface">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-14 text-center md:py-20">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-card bg-primary text-lg font-bold text-white">
              ED
            </span>
            <h1 className="text-3xl font-bold text-slate-900 md:text-5xl">
              EDLOCITY
            </h1>
          </div>

          <blockquote className="mt-5 text-base font-medium italic text-primary md:text-lg">
            "Smart preparation today builds your seat tomorrow."
          </blockquote>

          <p className="mt-4 max-w-2xl text-sm text-slate-600 md:text-base">
            All your entrance exam subjects, chapter-wise lectures, notes,
            library materials, and mentor guidance organized in one simple
            place.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              to={user ? "/exams" : "/login"}
              className="rounded-btn bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Explore Exams
            </Link>

            {!user && (
              <Link
                to="/register"
                className="rounded-btn border border-slate-300 bg-surface px-6 py-3 text-sm font-semibold text-slate-800 hover:border-primary hover:text-primary"
              >
                Join Us
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Public notices */}
      <NoticeBox />
    </div>
  );
}

export default LandingPage;