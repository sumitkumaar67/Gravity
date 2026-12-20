import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

const ROUTE_TITLES = [
  { path: "/", title: "EDLOCITY" },
  { path: "/login", title: "Login | EDLOCITY" },
  { path: "/register", title: "Sign Up | EDLOCITY" },
  { path: "/help", title: "Help & Support | EDLOCITY" },
  { path: "/about", title: "About | EDLOCITY" },
  { path: "/privacy", title: "Privacy Policy | EDLOCITY" },
  { path: "/home", title: "Home | EDLOCITY" },
  { path: "/exams", title: "Exams | EDLOCITY" },
  { path: "/exams/:examId", title: "Subjects | EDLOCITY" },
  { path: "/subjects/:subjectId", title: "Chapters | EDLOCITY" },
  { path: "/chapters/:chapterId", title: "Chapter | EDLOCITY" },
  { path: "/library", title: "Library | EDLOCITY" },
  { path: "/profile", title: "My Profile | EDLOCITY" },
  { path: "/mentors", title: "Mentors | EDLOCITY" },
  { path: "/connections", title: "My Connections | EDLOCITY" },
  { path: "/mentor", title: "Mentor Dashboard | EDLOCITY" },
  { path: "/admin/content", title: "Admin Content | EDLOCITY" },
  { path: "/admin/notices", title: "Admin Notices | EDLOCITY" },
  { path: "/admin/library", title: "Admin Library | EDLOCITY" },
  { path: "/admin/mentors", title: "Admin Mentors | EDLOCITY" },
];

function RouteTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const matched = ROUTE_TITLES.find((route) =>
      matchPath({ path: route.path, end: true }, pathname)
    );
    document.title = matched ? matched.title : "Page Not Found | EDLOCITY";
  }, [pathname]);

  return null;
}

export default RouteTitle;
