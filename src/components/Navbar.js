import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Determine dashboard link based on role
  let dashboardLink = "/";
  if (user?.role === "ADMIN") dashboardLink = "/admin/dashboard";
  // Removed: dashboard link for librarian
  else if (user?.role === "STUDENT") dashboardLink = "/student/dashboard";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4" style={{ boxShadow: "0 2px 12px #0002" }}>
      <div className="container">
        <Link className="navbar-brand fw-bold" to={dashboardLink} style={{ letterSpacing: 1 }}>Library Portal</Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="mainNavbar"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpanded(e => !e)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse${expanded ? " show" : ""}`} id="mainNavbar">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {user && (user.role === "ADMIN" || user.role === "LIBRARIAN") && (
              <li className="nav-item dropdown me-2">
                <a className="nav-link dropdown-toggle text-light d-flex align-items-center" href="#" id="profileDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i className="bi bi-person-circle me-1"></i>
                  {user.name} <span className="d-none d-md-inline">({user.email})</span>
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                  <li><Link className="dropdown-item" to={`/${user.role.toLowerCase()}/profile`}><i className="bi bi-person me-2"></i>Profile</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-danger" onClick={handleLogout}><i className="bi bi-box-arrow-right me-2"></i>Logout</button></li>
                </ul>
              </li>
            )}
            {user && user.role === "STUDENT" && (
              <li className="nav-item me-2">
                <span className="nav-link text-light">
                  <i className="bi bi-person-circle me-1"></i>
                  {user.name} <span className="d-none d-md-inline">({user.email})</span>
                </span>
              </li>
            )}
            {user && user.role === "STUDENT" && (
              <li className="nav-item">
                <button className="btn btn-outline-light ms-lg-2" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right me-1"></i> Logout
                </button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}