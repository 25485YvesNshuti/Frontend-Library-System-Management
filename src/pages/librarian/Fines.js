import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Button, Spinner, Alert, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

// Helper to get user role from localStorage (assuming it's stored as 'role')
function getRole() {
  return localStorage.getItem("role") || "STUDENT";
}

export default function Fines() {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const role = getRole();
  const navigate = useNavigate();

  // Fetch users for admin/librarian
  useEffect(() => {
    if (role !== "STUDENT") {
      fetch("http://localhost:8080/api/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      })
        .then(res => res.json())
        .then(data => setUsers(data.content || data || []))
        .catch(() => setUsers([]));
    }
  }, [role]);

  // Fetch fines based on role
  const fetchFines = () => {
    setLoading(true);
    setError("");
    if (role === "STUDENT") {
      studentApi.getMyFines(0, 50)
        .then(data => setFines(data.content || []))
        .catch(() => setError("Failed to fetch fines."))
        .finally(() => setLoading(false));
    } else {
      if (!selectedUser) {
        setFines([]);
        setLoading(false);
        return;
      }
      studentApi.getFinesByUser(selectedUser, 0, 50)
        .then(data => setFines(data.content || []))
        .catch(() => setError("Failed to fetch fines."))
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    if (role === "STUDENT" || (role !== "STUDENT" && selectedUser)) {
      fetchFines();
    }
  }, [role, selectedUser]);

  const handleMarkPaid = fineId => {
    studentApi.markFinePaid(fineId)
      .then(() => {
        setSuccess("Marked as paid!");
        fetchFines();
      })
      .catch(() => setError("Failed to mark as paid!"));
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Fines Management</h2>
      {role !== "STUDENT" && (
        <Form.Group className="mb-3">
          <Form.Label>Select Student</Form.Label>
          <Form.Select
            value={selectedUser}
            onChange={e => setSelectedUser(e.target.value)}
          >
            <option value="">Select a student...</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
            ))}
          </Form.Select>
        </Form.Group>
      )}
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>User</th><th>Book</th><th>Amount</th>
              <th>Reason</th><th>Paid</th><th>Date</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {fines.map((f, i) => (
              <tr key={f.id}>
                <td>{i + 1}</td>
                <td>{f.userName}</td>
                <td>{f.bookTitle}</td>
                <td>{f.amount}</td>
                <td>{f.reason}</td>
                <td>{f.paid ? "Yes" : "No"}</td>
                <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                <td>
                  {!f.paid && (
                    <Button size="sm" variant="success" className="me-2" onClick={() => handleMarkPaid(f.id)}>Mark Paid</Button>
                  )}
                </td>
              </tr>
            ))}
            {fines.length === 0 && <tr><td colSpan={8} className="text-center">No fines found.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}