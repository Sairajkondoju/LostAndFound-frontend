import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import AdminPanelPage from "./pages/AdminPanelPage";
import AuthPage from "./pages/AuthPage";
import ClaimItemPage from "./pages/ClaimItemPage";
import DashboardPage from "./pages/DashboardPage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ItemFormPage from "./pages/ItemFormPage";
import ItemsListPage from "./pages/ItemsListPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import QRTagPage from "./pages/QRTagPage";

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/lost-items" element={<ItemsListPage type="lost" />} />
        <Route path="/found-items" element={<ItemsListPage type="found" />} />
        <Route path="/lost-items/:id" element={<ItemDetailsPage type="lost" />} />
        <Route path="/found-items/:id" element={<ItemDetailsPage type="found" />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/smart-tags"
          element={
            <ProtectedRoute>
              <QRTagPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/report-lost"
          element={
            <ProtectedRoute>
              <ItemFormPage type="lost" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/report-found"
          element={
            <ProtectedRoute>
              <ItemFormPage type="found" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/claim/:foundItemId"
          element={
            <ProtectedRoute>
              <ClaimItemPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lost-items/:itemId/claim"
          element={
            <ProtectedRoute>
              <ClaimItemPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminPanelPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AppLayout>
  );
}
