import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import CreateAssignmentPage from "./pages/CreateAssignmentPage";
import TakeAssignmentPage from "./pages/TakeAssignmentPage";
import UpdateAssignmentPage from "./pages/UpdateAssignmentPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-assignment"
          element={
            <ProtectedRoute>
              <CreateAssignmentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/take-assignment/:id"
          element={
            <ProtectedRoute>
              <TakeAssignmentPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/update-assignment/:id"
          element={
            <ProtectedRoute>
              <UpdateAssignmentPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;