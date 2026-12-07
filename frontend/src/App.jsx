
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Home from "./pages/Home";
import PublicWedding from "./pages/PublicWedding";

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import Projects from "./admin/Projects";
import CreateWeddingProject from "./admin/CreateProject";
import EditWeddingProject from "./admin/EditWeddingProject";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestManagement from "./admin/GuestManagement";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/w/:slug" element={<PublicWedding />} />

        {/* Admin login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected admin pages */}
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
        </Route>

        {/* Unknown URL */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
