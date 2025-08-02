import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import * as XLSX from "xlsx";
import {
  Table, Button, Spinner, Alert, Form, Modal
} from "react-bootstrap";

export default function IssuedBooks() {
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
  const navigate = useNavigate();
  const [issued, setIssued] = useState([]);
  const [books, setBooks] = useState([]);
  const [currentUserId, setCurrentUserId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form inputs
  const [bookId, setBookId] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Edit modal
  const [editing, setEditing] = useState(false);
  const [editBook, setEditBook] = useState(null);

  useEffect(() => {
    fetchIssuedBooks();
    api.get("/books")
      .then(res => setBooks(res.data))
      .catch(() => setError("Failed to load books."));
    api.get("/me")
      .then(res => setCurrentUserId(res.data.id))
      .catch(err => {
        if (err && err.response && err.response.status === 403) {
          setError("You are not authenticated. Please log in.");
        } else {
          setError("Failed to load current user.");
        }
      });
  }, []);

  const fetchIssuedBooks = () => {
    setLoading(true);
    api.get("/issued-books/paged")
      .then(res => setIssued(res.data.content || []))
      .catch(() => setError("Failed to fetch issued books."))
      .finally(() => setLoading(false));
  };

  const handleIssueBook = e => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!currentUserId) {
      setError("You are not authenticated. Please log in.");
      return;
    }
    if (!bookId) {
      setError("Please select a valid book.");
      return;
    }
    // Validate bookId is in books list and has available copies
    const validBook = books.find(b => String(b.id) === String(bookId));
    if (!validBook) {
      setError("Selected book does not exist. Please choose a valid book.");
      return;
    }
    if (validBook.availableCopies <= 0) {
      setError("No available copies for this book.");
      return;
    }
    // Allow dueDate to be optional (backend will default to 14 days)
    const payload = {
      bookId: Number(bookId),
      userId: currentUserId,
      dueDate: dueDate || null
    };
    api.post("/issued-books/issue", payload)
      .then(() => {
        setSuccess("Book issued!");
        setBookId(""); setDueDate("");
        fetchIssuedBooks();
      })
      .catch(err => {
        let msg = "Failed to issue book!";
        if (err && err.response) {
          const { status, data } = err.response;
          // Show all backend validation errors
          if (typeof data === "string") {
            if (data === "Book not found") {
              msg = "Book not found. Please select a valid book.";
            } else if (data === "No available copies") {
              msg = "No available copies for this book.";
            } else if (data.includes("maximum number of books")) {
              msg = "Student has already borrowed the maximum number of books (3).";
            } else if (data === "User not found") {
              msg = "User not found. Please log in.";
            } else {
              msg = data;
            }
          } else if (data && (data.message || data.error)) {
            msg = data.message || data.error;
          } else if (data) {
            msg = JSON.stringify(data);
          } else {
            msg = `Error ${status}`;
          }
        }
        setError(msg);
      });
  };

  const handleReturn = id => {
    setError(""); setSuccess("");
    api.put(`/issued-books/${id}/return`)
      .then(() => { setSuccess("Book returned!"); fetchIssuedBooks(); })
      .catch(() => setError("Failed to return book!"));
  };

  const handleOverdue = id => {
    setError(""); setSuccess("");
    api.put(`/issued-books/${id}/overdue`)
      .then(() => { setSuccess("Marked overdue!"); fetchIssuedBooks(); })
      .catch(() => setError("Failed to mark overdue!"));
  };

  const handleDelete = id => {
    setError(""); setSuccess("");
    if (window.confirm("Delete this issued book?")) {
      api.delete(`/issued-books/${id}`)
        .then(() => { setSuccess("Deleted!"); fetchIssuedBooks(); })
        .catch(() => setError("Failed to delete!"));
    }
  };

  const openEditModal = book => {
    setEditBook(book);
    setEditing(true);
  };

  const handleUpdate = () => {
    setError(""); setSuccess("");
    const payload = {
      dueDate: editBook.dueDate,
      status: editBook.status
    };
    api.put(`/issued-books/${editBook.id}`, payload)
      .then(() => {
        setSuccess("Updated!");
        setEditing(false);
        fetchIssuedBooks();
      })
      .catch(() => setError("Failed to update!"));
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Issued Books</h2>

      {error && <Alert variant="danger" onClose={() => setError("")} dismissible>{error}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess("")} dismissible>{success}</Alert>}

      {/* Issue Book Form */}
      <Form onSubmit={handleIssueBook} className="mb-4">
        <Form.Group className="mb-2">
          <Form.Label>Book</Form.Label>
          <Form.Select value={bookId} onChange={e => setBookId(e.target.value)} required disabled={books.length === 0}>
            <option value="">Select Book</option>
            {books.map(book => (
              <option key={book.id} value={book.id} disabled={book.availableCopies <= 0}>{book.title} {book.availableCopies <= 0 ? "(No copies)" : ""}</option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Due Date</Form.Label>
          <Form.Control type="datetime-local" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          <Form.Text className="text-muted">Leave blank for default 14 days.</Form.Text>
        </Form.Group>
        <Button type="submit" disabled={!currentUserId || books.length === 0 || !bookId}>Issue Book</Button>
      </Form>

      {/* Export Button */}
      <div className="mb-2 d-flex justify-content-end">
        <Button variant="success" size="sm" onClick={exportIssuedBooksExcel} disabled={!issued?.length} title="Export to Excel">
          <i className="bi bi-file-earmark-excel me-1"></i> Export to Excel
        </Button>
      </div>

      {/* Issued Books Table */}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>User</th><th>Book</th><th>Issued</th>
              <th>Due</th><th>Status</th><th>Returned</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {issued.map((b, i) => (
              <tr key={b.id}>
                <td>{i + 1}</td>
                <td>{b.userName}</td>
                <td>{b.bookTitle}</td>
                <td>{b.issuedAt?.slice(0,19).replace("T"," ")}</td>
                <td>{b.dueDate?.slice(0,19).replace("T"," ")}</td>
                <td>{b.status}</td>
                <td>{b.returnedAt?.slice(0,19).replace("T"," ") || "-"}</td>
                <td>
                  {(b.status === "ISSUED" || b.status === "OVERDUE") && (
                    <Button size="sm" variant="success" className="me-2" onClick={() => handleReturn(b.id)}>Return</Button>
                  )}
                  {b.status === "ISSUED" && (
                    <Button size="sm" variant="warning" className="me-2" onClick={() => handleOverdue(b.id)}>Mark Overdue</Button>
                  )}
                  <Button size="sm" variant="info" className="me-2" onClick={() => openEditModal(b)}>Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(b.id)}>Delete</Button>
                </td>
              </tr>
            ))}
            {issued.length === 0 && <tr><td colSpan={8} className="text-center">No issued books.</td></tr>}
          </tbody>
        </Table>
      )}

      {/* Edit Modal */}
      <Modal show={editing} onHide={() => setEditing(false)}>
        <Modal.Header closeButton><Modal.Title>Edit Issued Book</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-2">
            <Form.Label>Due Date</Form.Label>
            <Form.Control
              type="datetime-local"
              value={editBook?.dueDate?.slice(0,16) || ""}
              onChange={e => setEditBook({ ...editBook, dueDate: e.target.value })}
            />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={editBook?.status}
              onChange={e => setEditBook({ ...editBook, status: e.target.value })}
            >
              <option value="ISSUED">ISSUED</option>
              <option value="OVERDUE">OVERDUE</option>
              <option value="RETURNED">RETURNED</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleUpdate}>Save</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}