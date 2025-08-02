import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import * as XLSX from "xlsx";
import { Table, Button, Spinner, Alert } from "react-bootstrap";

export default function LibrarianIssuedBooks() {
  // Excel export for Issued Books
  const exportIssuedBooksExcel = () => {
    if (!issued?.length) return;
    const data = issued.map((b, i) => ({
      '#': i + 1,
      'User': b.userName,
      'Book': b.bookTitle,
      'Issued': b.issuedAt?.slice(0,19).replace('T',' '),
      'Due': b.dueDate?.slice(0,19).replace('T',' '),
      'Status': b.status,
      'Returned': b.returnedAt?.slice(0,19).replace('T',' ') || '-'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Issued Books");
    XLSX.writeFile(wb, "issued_books.xlsx");
  };
  const [issued, setIssued] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchIssuedBooks = () => {
    setLoading(true);
    api.get("/issued-books/paged")
      .then(res => setIssued(res.data.content || []))
      .catch(() => setError("Failed to fetch issued books."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchIssuedBooks(); }, []);

  const handleReturn = id => {
    api.put(`/issued-books/${id}/return`)
      .then(() => { setSuccess("Book returned!"); fetchIssuedBooks(); })
      .catch(() => setError("Failed to return book!"));
  };

  const handleOverdue = id => {
    api.put(`/issued-books/${id}/overdue`)
      .then(() => { setSuccess("Marked overdue!"); fetchIssuedBooks(); })
      .catch(() => setError("Failed to mark overdue!"));
  };

  return (
    
    <div className="container mt-4">
      <h2>Issued Books</h2>
      {/* Export Button */}
      <div className="mb-2 d-flex justify-content-end">
        <Button variant="success" size="sm" onClick={exportIssuedBooksExcel} disabled={!issued?.length} title="Export to Excel">
          <i className="bi bi-file-earmark-excel me-1"></i> Export to Excel
        </Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>User</th><th>Book</th><th>Issued</th><th>Due</th>
              <th>Status</th><th>Returned</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {issued.map((b, i) => (
              <tr key={b.id}>
                <td>{i + 1}</td>
                <td>{b.userName}</td>
                <td>{b.bookTitle}</td>
                <td>{b.issuedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{b.dueDate?.slice(0, 19).replace("T", " ")}</td>
                <td>{b.status}</td>
                <td>{b.returnedAt?.slice(0, 19).replace("T", " ") || "-"}</td>
                <td>
                  {(b.status === "ISSUED" || b.status === "OVERDUE") && (
                    <Button size="sm" variant="success" className="me-2" onClick={() => handleReturn(b.id)}>Return</Button>
                  )}
                  {b.status === "ISSUED" && (
                    <Button size="sm" variant="warning" onClick={() => handleOverdue(b.id)}>Mark Overdue</Button>
                  )}
                </td>
              </tr>
            ))}
            {issued.length === 0 && <tr><td colSpan={8} className="text-center">No issued books.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}