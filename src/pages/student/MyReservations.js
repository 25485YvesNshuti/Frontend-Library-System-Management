import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Spinner, Alert } from "react-bootstrap";

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    Promise.all([
      studentApi.getMyReservationsPaged(0, 50),
      studentApi.getAvailableBooks()
    ])
      .then(([reservs, books]) => {
        setReservations(reservs.content || []);
        setBooks(books);
      })
      .catch(() => setError("Failed to fetch reservations or books."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      // Format expiresAt as LocalDateTime: YYYY-MM-DDTHH:mm:ss
      const formattedExpiresAt = expiresAt.length === 16
        ? expiresAt + ":00"
        : expiresAt;
      await studentApi.reserveBook(selectedBookId, formattedExpiresAt);
      setSuccess("Reservation successful.");
      // Refresh reservations
      const token = localStorage.getItem("token");
      const reservs = await studentApi.getMyReservationsPaged(0, 50);
      setReservations(reservs.content || []);
      setSelectedBookId("");
      setExpiresAt("");
    } catch (err) {
      setError(err.message || "Failed to reserve book.");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="container mt-4">
      <h2>My Reservations</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <form className="mb-4" onSubmit={handleSubmit}>
        <div className="row align-items-end">
          <div className="col-md-5">
            <label htmlFor="bookSelect" className="form-label">Book</label>
            <select
              id="bookSelect"
              className="form-select"
              value={selectedBookId}
              onChange={e => setSelectedBookId(e.target.value)}
              required
            >
              <option value="">Select a book...</option>
              {books.map(book => (
                <option key={book.id} value={book.id}>{book.title}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label htmlFor="expiresAt" className="form-label">Expiry Date & Time</label>
            <input
              type="datetime-local"
              id="expiresAt"
              className="form-control"
              value={expiresAt}
              onChange={e => setExpiresAt(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
              {submitting ? "Reserving..." : "Reserve Book"}
            </button>
          </div>
        </div>
      </form>
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>Book</th><th>Status</th>
              <th>Reserved</th><th>Expires</th><th>Notified</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{r.bookTitle}</td>
                <td>{r.status}</td>
                <td>{r.reservedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.expiresAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{r.notifiedAt?.slice(0, 19).replace("T", " ") || "-"}</td>
              </tr>
            ))}
            {reservations.length === 0 && <tr><td colSpan={6} className="text-center">No reservations.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}