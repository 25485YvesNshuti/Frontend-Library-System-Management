import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { Table, Button, Spinner, Alert } from "react-bootstrap";

export default function Renewals() {
  const navigate = useNavigate();
  const [renewals, setRenewals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchRenewals = () => {
    setLoading(true);
    api.get("/renewals/paged")
      .then(res => setRenewals(res.data.content || []))
      .catch(() => setError("Failed to fetch renewals."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRenewals(); }, []);

  const handleStatus = (id, status) => {
    api.put(`/renewals/${id}/status?status=${status}`)
      .then(() => { setSuccess(`Marked as ${status}`); fetchRenewals(); })
      .catch(() => setError("Failed to update status!"));
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Renewals</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr><th>#</th><th>User</th><th>Book</th><th>Requested</th><th>New Due</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {renewals.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{r.userName}</td>
                <td>{r.issuedBookId}</td>
                <td>{r.requestedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.newDueDate?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.status}</td>
                <td>
                  {r.status === "PENDING" && (
                    <>
                      <Button size="sm" variant="success" className="me-2" onClick={() => handleStatus(r.id, "APPROVED")}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => handleStatus(r.id, "REJECTED")}>Reject</Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {renewals.length === 0 && <tr><td colSpan={7} className="text-center">No renewals.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}