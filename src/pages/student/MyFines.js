import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Spinner, Alert, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function MyFines() {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    studentApi.getMyFines(0, 50)
      .then(data => setFines(data.content || []))
      .catch(() => setError("Failed to fetch fines."))
      .finally(() => setLoading(false));
  }, []);
  // Only show unpaid fines in the main table and summary
  const unpaidFines = fines.filter(f => !f.paid);
  // Show all paid fines, including amount 0, for full payment history
  const paidFines = fines.filter(f => f.paid);
  const totalUnpaid = unpaidFines.reduce((sum, f) => sum + (Number(f.amount) || 0), 0);
  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>My Fines</h2>
      <div className="mb-3">
        <strong>Fines Unpaid:</strong> {totalUnpaid}
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <>
          <h5>Unpaid Fines</h5>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th><th>Book</th><th>Amount</th>
                <th>Reason</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {unpaidFines.map((f, i) => (
                <tr key={f.id}>
                  <td>{i + 1}</td>
                  <td>{f.bookTitle}</td>
                  <td>{f.amount}</td>
                  <td>{f.reason}</td>
                  <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                </tr>
              ))}
              {unpaidFines.length === 0 && <tr><td colSpan={5} className="text-center">No unpaid fines.</td></tr>}
            </tbody>
          </Table>
          {paidFines.length > 0 && (
            <>
              <h5>Paid Fines</h5>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>#</th><th>Book</th><th>Amount</th>
                    <th>Reason</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paidFines.map((f, i) => (
                    <tr key={f.id}>
                      <td>{i + 1}</td>
                      <td>{f.bookTitle}</td>
                      <td>{f.amount}</td>
                      <td>{f.reason}</td>
                      <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </>
          )}
        </>
      )}
    </div>
  );
}