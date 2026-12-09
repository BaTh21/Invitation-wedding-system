
import React from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";

// =====================================================
// PUBLIC PAGES
// =====================================================

import Home from "./pages/Home";
import PublicWedding from "./pages/PublicWedding";

// =====================================================
// ADMIN PAGES
// =====================================================

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import Projects from "./admin/Projects";
import CreateWeddingProject from "./admin/CreateProject";
import EditWeddingProject from "./admin/EditWeddingProject";
import GuestManagement from "./admin/GuestManagement";
import ProjectMediaManager from "./admin/ProjectMediaManager";

// =====================================================
// COMPONENTS
// =====================================================

import ProtectedRoute from "./components/ProtectedRoute";

// =====================================================
// PROJECT MEDIA PAGE
// =====================================================

function ProjectMediaPage() {
  const { id } = useParams();

  return (
    <ProjectMediaManager projectId={id} />
  );
}

// =====================================================
// MAIN APP
// =====================================================

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ========================================= */}
        {/* PUBLIC PAGES */}
        {/* ========================================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/w/:slug"
          element={<PublicWedding />}
        />

        {/* ========================================= */}
        {/* ADMIN LOGIN */}
        {/* ========================================= */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* ========================================= */}
        {/* PROTECTED ADMIN PAGES */}
        {/* ========================================= */}

        <Route element={<ProtectedRoute />}>

          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/projects"
            element={<Projects />}
          />

          <Route
            path="/admin/projects/create"
            element={<CreateWeddingProject />}
          />

          <Route
            path="/admin/projects/:id/edit"
            element={<EditWeddingProject />}
          />

          <Route
            path="/admin/projects/:projectId/guests"
            element={<GuestManagement />}
          />

          {/* COUPLE MEDIA MANAGEMENT */}

          <Route
            path="/admin/projects/:id/media"
            element={<ProjectMediaPage />}
          />

        </Route>

        {/* ========================================= */}
        {/* UNKNOWN URL */}
        {/* ========================================= */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
