import React from "react";
import Landing from "./Landing";
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthContext } from "./contexts/AuthContext";
import 'bootstrap/dist/css/bootstrap.min.css';
// Admin imports
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProfile from "./pages/admin/Profile";
import StudentDashboard from "./pages/student/Dashboard";
import Users from "./pages/admin/Users";
import Books from "./pages/admin/Books";
import Categories from "./pages/admin/Categories";
import IssuedBooks from "./pages/admin/IssuedBooks";
import Fines from "./pages/admin/Fines";
import LostBooks from "./pages/admin/LostBooks";
import StudentLostBooks from "./pages/student/StudentLostBooks";
import StudentLostBookReports from "./pages/student/StudentLostBookReports";
import StudentReportLostBook from "./pages/student/StudentReportLostBook";
import AdminLostBooks from "./pages/admin/AdminLostBooks";
import LibrarianLostBooks from "./pages/librarian/LibrarianLostBooks";
import Renewals from "./pages/admin/Renewals";
import Reservations from "./pages/admin/Reservations";
import Notifications from "./pages/admin/Notifications";

// Student imports
import MyIssuedBooks from "./pages/student/MyIssuedBooks";
import MyFines from "./pages/student/MyFines";
import MyRenewals from "./pages/student/MyRenewals";
import MyReservations from "./pages/student/MyReservations";
import MyLostBooks from "./pages/student/MyLostBooks";
import MyNotifications from "./pages/student/MyNotifications";

// Librarian imports
// Removed: import LibrarianDashboard for admin
import LibrarianProfile from "./pages/librarian/Profile";
import LibrarianIssuedBooks from "./pages/librarian/IssuedBooks";
import LibrarianReservations from "./pages/librarian/Reservations";
import LibrarianRenewals from "./pages/librarian/Renewals";
// import LibrarianLostBooks from "./pages/librarian/LostBooks";
import LibrarianFines from "./pages/librarian/Fines";
import LibrarianNotifications from "./pages/librarian/Notifications";

// Auth pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import AuthLayout from "./pages/auth/AuthLayout";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Admin-only routes */}
          <Route path="/admin/dashboard" element={<RequireAuth role="ADMIN"><AdminDashboard /></RequireAuth>} />
          <Route path="/admin/profile" element={<RequireAuth role="ADMIN"><AdminProfile /></RequireAuth>} />
          <Route path="/admin/users" element={<RequireAuth role="ADMIN"><Users /></RequireAuth>} />
          <Route path="/admin/books" element={<RequireAuth role="ADMIN"><Books /></RequireAuth>} />
          <Route path="/admin/categories" element={<RequireAuth role="ADMIN"><Categories /></RequireAuth>} />
          <Route path="/admin/issued-books" element={<RequireAuth role="ADMIN"><IssuedBooks /></RequireAuth>} />
          <Route path="/admin/fines" element={<RequireAuth role="ADMIN"><Fines /></RequireAuth>} />
          <Route path="/admin/lost-books" element={<RequireAuth role="ADMIN"><AdminLostBooks /></RequireAuth>} />
          <Route path="/admin/renewals" element={<RequireAuth role="ADMIN"><Renewals /></RequireAuth>} />
          <Route path="/admin/reservations" element={<RequireAuth role="ADMIN"><Reservations /></RequireAuth>} />
          <Route path="/admin/notifications" element={<RequireAuth role="ADMIN"><Notifications /></RequireAuth>} />

          {/* Student-only routes */}
          <Route path="/student/dashboard" element={<RequireAuth role="STUDENT"><StudentDashboard /></RequireAuth>} />
          <Route path="/student/issued-books" element={<RequireAuth role="STUDENT"><MyIssuedBooks /></RequireAuth>} />
          <Route path="/student/fines" element={<RequireAuth role="STUDENT"><MyFines /></RequireAuth>} />
          <Route path="/student/renewals" element={<RequireAuth role="STUDENT"><MyRenewals /></RequireAuth>} />
          <Route path="/student/reservations" element={<RequireAuth role="STUDENT"><MyReservations /></RequireAuth>} />
          <Route path="/student/lost-books" element={<RequireAuth role="STUDENT"><StudentLostBooks /></RequireAuth>} />
          <Route path="/student/lost-book-reports" element={<RequireAuth role="STUDENT"><StudentLostBookReports /></RequireAuth>} />
          <Route path="/student/report-lost-book" element={<RequireAuth role="STUDENT"><StudentReportLostBook /></RequireAuth>} />
          <Route path="/student/notifications" element={<RequireAuth role="STUDENT"><MyNotifications /></RequireAuth>} />

          {/* Librarian-only routes */}
          {/* Removed: /librarian/dashboard route for admin */}
          <Route path="/librarian/profile" element={<RequireAuth role="LIBRARIAN"><LibrarianProfile /></RequireAuth>} />
          <Route path="/librarian/issued-books" element={<RequireAuth role="LIBRARIAN"><LibrarianIssuedBooks /></RequireAuth>} />
          <Route path="/librarian/reservations" element={<RequireAuth role="LIBRARIAN"><LibrarianReservations /></RequireAuth>} />
          <Route path="/librarian/renewals" element={<RequireAuth role="LIBRARIAN"><LibrarianRenewals /></RequireAuth>} />
          <Route path="/librarian/lost-books" element={<RequireAuth role="LIBRARIAN"><LibrarianLostBooks /></RequireAuth>} />
          <Route path="/librarian/fines" element={<RequireAuth role="LIBRARIAN"><LibrarianFines /></RequireAuth>} />
          <Route path="/librarian/notifications" element={<RequireAuth role="LIBRARIAN"><LibrarianNotifications /></RequireAuth>} />

          {/* Auth routes with left image and right form */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          {/* Static pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contacts" element={<Contact />} />
          {/* Catch-all route redirects to landing */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

function RequireAuth({ children, role }) {
  const { token, user } = React.useContext(AuthContext);
  if (!token || !user || user.role !== role) {
    return <Navigate to="/login" />;
  }
  return children;
}