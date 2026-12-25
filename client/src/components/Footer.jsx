import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "./BrandLogo";

const ROLE_HOME = {
  student: "/home",
  mentor: "/mentor",
  admin: "/admin",
};

function Footer() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <footer className="mt-auto bg-navy text-cream-alt">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-col justify-between gap-12 md:flex-row">
          <div>
            <Link to="/">
              <BrandLogo size="md" theme="dark" />
            </Link>
            <p className="mt-3 max-w-xs text-sm text-cream-alt/75">
              Organized entrance-exam prep with chapter-wise resources, notices,
              and 1:1 mentor guidance.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:gap-12">
            <div>
              <h3 className="font-sans text-sm font-semibold text-cream">
                Prepare
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-alt/85">
                <li>
                  <Link to="/exams" className="hover:text-white">
                    Exams
                  </Link>
                </li>
                <li>
                  <Link to="/mentors" className="hover:text-white">
                    Mentors
                  </Link>
                </li>
                <li>
                  <Link to="/notices" className="hover:text-white">
                    Notices
                  </Link>
                </li>
                <li>
                  <a href="/#faqs" className="hover:text-white">
                    FAQs
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-cream">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-alt/85">
                <li>
                  <Link to="/about" className="hover:text-white">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="hover:text-white">
                    Help &amp; Support
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-sm font-semibold text-cream">
                Account
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-alt/85">
                {user ? (
                  <>
                    <li>
                      <Link
                        to={ROLE_HOME[user.role] || "/"}
                        className="hover:text-white"
                      >
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="text-left hover:text-white"
                      >
                        Log out
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/login" className="hover:text-white">
                        Log in
                      </Link>
                    </li>
                    <li>
                      <Link to="/register" className="hover:text-white">
                        Sign up
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/20 pt-8 text-sm text-cream-alt/75">
          &copy; {new Date().getFullYear()} Gravity. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
