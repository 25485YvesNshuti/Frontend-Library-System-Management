import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Spinner, Alert } from "react-bootstrap";

export default function MyRenewals() {
  const [renewals, setRenewals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    studentApi.getMyRenewalsPaged(0, 50)
      .then(data => setRenewals(data.content || []))
      .catch(() => setError("Failed to fetch renewals."))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="container mt-4">
      <h2>My Renewals</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>Book</th><th>Requested</th>
              <th>New Due</th><th>Status</th><th>Approved</th>
            </tr>
          </thead>
          <tbody>
            {renewals.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{r.issuedBookId}</td>
                <td>{r.requestedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.newDueDate?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.status}</td>
                <td>{r.approvedAt?.slice(0, 19).replace("T", " ") || "-"}</td>
              </tr>
            ))}
            {renewals.length === 0 && <tr><td colSpan={6} className="text-center">No renewals.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}