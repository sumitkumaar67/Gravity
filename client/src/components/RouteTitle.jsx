import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

const ROUTE_TITLES = [
  { path: "/", title: "Gravity" },
  { path: "/login", title: "Login | Gravity" },
  { path: "/register", title: "Sign Up | Gravity" },
  { path: "/help", title: "Help & Support | Gravity" },
  { path: "/about", title: "About | Gravity" },
  { path: "/privacy", title: "Privacy Policy | Gravity" },
  { path: "/home", title: "Home | Gravity" },
  { path: "/exams", title: "Exams | Gravity" },
  { path: "/exams/:examId", title: "Subjects | Gravity" },
  { path: "/subjects/:subjectId", title: "Chapters | Gravity" },
  { path: "/chapters/:chapterId", title: "Chapter | Gravity" },
  { path: "/library", title: "Library | Gravity" },
  { path: "/notices", title: "Notices | Gravity" },
  { path: "/profile", title: "My Profile | Gravity" },
  { path: "/mentors", title: "Mentors | Gravity" },
  { path: "/connections", title: "My Connections | Gravity" },
  { path: "/mentor", title: "Mentor Dashboard | Gravity" },
  { path: "/admin/content", title: "Admin Content | Gravity" },
  { path: "/admin/notices", title: "Admin Notices | Gravity" },
  { path: "/admin/library", title: "Admin Library | Gravity" },
  { path: "/admin/mentors", title: "Admin Mentors | Gravity" },
];

function RouteTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const matched = ROUTE_TITLES.find((route) =>
      matchPath({ path: route.path, end: true }, pathname)
    );
    document.title = matched ? matched.title : "Page Not Found | Gravity";
  }, [pathname]);

  return null;
}

export default RouteTitle;
