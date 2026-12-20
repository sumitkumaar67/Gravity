import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import MentorProfileTab from "./mentor/MentorProfileTab";
import MentorRequestsTab from "./mentor/MentorRequestsTab";
import MentorResourcesTab from "./mentor/MentorResourcesTab";

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "requests", label: "Requests" },
  { id: "resources", label: "Resources" },
];

function MentorPage() {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState("profile");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
          Mentor Dashboard
        </h1>
        {user && (
          <p className="mt-1 text-sm text-slate-600">Welcome, {user.name}</p>
        )}
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        {/* Mobile tabs / Desktop sidebar */}
        <aside className="md:w-56 md:shrink-0">
          <nav
            className="flex flex-wrap gap-2 rounded-card border border-slate-200 bg-surface p-2 md:flex-col"
            aria-label="Mentor sections"
          >
            {SECTIONS.map((section) => {
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`rounded-btn px-4 py-2 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {section.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          {activeSection === "profile" && <MentorProfileTab />}
          {activeSection === "requests" && <MentorRequestsTab />}
          {activeSection === "resources" && <MentorResourcesTab />}
        </section>
      </div>
    </div>
  );
}

export default MentorPage;
