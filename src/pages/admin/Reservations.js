import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { Table, Button, Spinner, Alert } from "react-bootstrap";

export default function Reservations() {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchReservations = () => {
    setLoading(true);
    api.get("/reservations/paged")
      .then(res => setReservations(res.data.content || []))
      .catch(() => setError("Failed to fetch reservations."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleStatus = (id, status) => {
    api.put(`/reservations/${id}/status?status=${status}`)
      .then(() => { setSuccess(`Marked as ${status}`); fetchReservations(); })
      .catch(() => setError("Failed to update status!"));
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Reservations</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr><th>#</th><th>User</th><th>Book</th><th>Status</th><th>Reserved</th><th>Expires</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {reservations.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{r.userName}</td>
                <td>{r.bookTitle}</td>
                <td>{r.status}</td>
                <td>{r.reservedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.expiresAt?.slice(0, 19).replace("T", " ")}</td>
                <td>
                  {r.status === "WAITING" && (
                    <Button size="sm" variant="success" onClick={() => handleStatus(r.id, "NOTIFIED")}>Notify</Button>
                  )}
                  {r.status !== "EXPIRED" && (
                    <Button size="sm" variant="warning" onClick={() => handleStatus(r.id, "EXPIRED")}>Expire</Button>
                  )}
                </td>
              </tr>
            ))}
            {reservations.length === 0 && <tr><td colSpan={7} className="text-center">No reservations.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}