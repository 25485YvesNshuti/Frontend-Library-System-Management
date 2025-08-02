import React, { useContext } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { Card, Button, Dropdown } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function LibrarianProfile() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="text-primary fw-bold mb-0">Librarian Profile</h2>
        <Dropdown align="end">
          <Dropdown.Toggle variant="light" id="dropdown-basic">
            <i className="bi bi-person-circle me-1"></i> {user.name}
          </Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item disabled><i className="bi bi-person me-2"></i>{user.email}</Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item onClick={() => { logout(); navigate("/login"); }} className="text-danger">
              <i className="bi bi-box-arrow-right me-2"></i>Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
      <Card className="shadow-sm" style={{ maxWidth: 500 }}>
        <Card.Body>
          <h5 className="fw-bold mb-3">{user.name}</h5>
          <div><b>Email:</b> {user.email}</div>
          <div><b>Role:</b> {user.role}</div>
        </Card.Body>
      </Card>
    </div>
  );
}
