import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Offers from "./pages/Offers";
import OfferDetail from "./pages/OfferDetail";
import DashboardRedirect from "./pages/DashboardRedirect";
import NotFound from "./pages/NotFound";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentApplications from "./pages/student/StudentApplications";
import StudentProfile from "./pages/student/StudentProfile";

import CompanyDashboard from "./pages/company/CompanyDashboard";
import CompanyOffers from "./pages/company/CompanyOffers";
import OfferForm from "./pages/company/OfferForm";
import CompanyOfferApplications from "./pages/company/CompanyOfferApplications";
import CompanyProfile from "./pages/company/CompanyProfile";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/offres" element={<Offers />} />
        <Route path="/offres/:id" element={<OfferDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Redirige vers l'espace selon le rôle */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          }
        />

        {/* Espace étudiant */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/applications"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentApplications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute role="STUDENT">
              <StudentProfile />
            </ProtectedRoute>
          }
        />

        {/* Espace entreprise */}
        <Route
          path="/company/dashboard"
          element={
            <ProtectedRoute role="COMPANY">
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/offers"
          element={
            <ProtectedRoute role="COMPANY">
              <CompanyOffers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/offers/new"
          element={
            <ProtectedRoute role="COMPANY">
              <OfferForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/offers/:id/edit"
          element={
            <ProtectedRoute role="COMPANY">
              <OfferForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/offers/:id/applications"
          element={
            <ProtectedRoute role="COMPANY">
              <CompanyOfferApplications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/profile"
          element={
            <ProtectedRoute role="COMPANY">
              <CompanyProfile />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
