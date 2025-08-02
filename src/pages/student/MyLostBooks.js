import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Spinner, Alert } from "react-bootstrap";

export default function MyLostBooks() {
  const [lostBooks, setLostBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    studentApi.getMyLostBooksPaged(0, 50)
      .then(data => setLostBooks(data.content || []))
      .catch(() => setError("Failed to fetch lost books."))
      .finally(() => setLoading(false));
  }, []);
  return (
    <div className="container mt-4">
      <h2>My Lost Books</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>Book</th><th>Fine</th><th>Status</th><th>Reported</th>
            </tr>
          </thead>
          <tbody>
            {lostBooks.map((b, i) => (
              <tr key={b.id}>
                <td>{i + 1}</td>
                <td>{b.bookTitle}</td>
                <td>{b.fineAmount}</td>
                <td>{b.status}</td>
                <td>{b.reportedAt?.slice(0, 19).replace("T", " ")}</td>
              </tr>
            ))}
            {lostBooks.length === 0 && <tr><td colSpan={5} className="text-center">No lost books.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}