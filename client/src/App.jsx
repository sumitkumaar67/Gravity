import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/MainLayout.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import NoticesPage from "./pages/NoticesPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import StudentHomePage from "./pages/StudentHomePage.jsx";
import ExamsPage from "./pages/ExamsPage.jsx";
import ExamPage from "./pages/ExamPage.jsx";
import SubjectPage from "./pages/SubjectPage.jsx";
import ChapterPage from "./pages/ChapterPage.jsx";
import LibraryPage from "./pages/LibraryPage.jsx";
import StudentProfilePage from "./pages/StudentProfilePage.jsx";
import MentorsPage from "./pages/MentorsPage.jsx";
import ConnectionsPage from "./pages/ConnectionsPage.jsx";
import MentorPage from "./pages/MentorPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import ContentManagerPage from "./pages/admin/ContentManagerPage.jsx";
import AdminNoticesPage from "./pages/admin/AdminNoticesPage.jsx";
import AdminLibraryPage from "./pages/admin/AdminLibraryPage.jsx";
import AdminMentorsPage from "./pages/admin/AdminMentorsPage.jsx";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/mentors" element={<MentorsPage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/home" element={<StudentHomePage />} />
          <Route path="/profile" element={<StudentProfilePage />} />
          <Route path="/connections" element={<ConnectionsPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={["student", "mentor", "admin"]} />
          }
        >
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/exams/:examId" element={<ExamPage />} />
          <Route path="/subjects/:subjectId" element={<SubjectPage />} />
          <Route path="/chapters/:chapterId" element={<ChapterPage />} />
          <Route path="/library" element={<LibraryPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["mentor"]} />}>
          <Route path="/mentor" element={<MentorPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="content" replace />} />
            <Route path="content" element={<ContentManagerPage />} />
            <Route path="notices" element={<AdminNoticesPage />} />
            <Route path="library" element={<AdminLibraryPage />} />
            <Route path="mentors" element={<AdminMentorsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;