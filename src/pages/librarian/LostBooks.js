import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import * as XLSX from "xlsx";
import { Table, Button, Spinner, Alert, Form, Modal } from "react-bootstrap";

export default function LibrarianLostBooks() {
  // Excel export for Lost Books
  const exportLostBooksExcel = () => {
    if (!lostBooks?.length) return;
    const data = lostBooks.map((l, i) => ({
      '#': i + 1,
      'User': l.userName,
      'Book': l.bookTitle,
      'Fine': l.fineAmount,
      'Status': l.status,
      'Reported': l.reportedAt?.slice(0,19).replace('T',' ')
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Lost Books");
    XLSX.writeFile(wb, "lost_books.xlsx");
  };
  const [lostBooks, setLostBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedLostBook, setSelectedLostBook] = useState(null);
  const [status, setStatus] = useState("");
  const [fineAmount, setFineAmount] = useState("");

  const fetchLostBooks = () => {
    setLoading(true);
    setError("");
    studentApi.getAllLostBooks(0, 50)
      .then(data => setLostBooks(data.content || []))
      .catch(() => setError("Failed to fetch lost books."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLostBooks(); }, []);

  const handleUpdateStatus = (id, status) => {
    studentApi.updateLostBookStatus(id, status)
      .then(() => { setSuccess(`Marked as ${status}`); fetchLostBooks(); })
      .catch(() => setError("Failed to update status!"));

  const handleEdit = lb => {
    setSelectedLostBook(lb);
    setStatus(lb.status);
    setFineAmount(lb.fineAmount);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    setError("");
    setSuccess("");
    try {
      await studentApi.updateLostBookStatus(selectedLostBook.id, status);
      await studentApi.updateLostBookFine(selectedLostBook.id, fineAmount);
      setShowModal(false);
      setSuccess("Lost book updated.");
      fetchLostBooks();
    } catch (err) {
      setError("Update failed.");
    }
  };
  };

  return (
    <div className="container mt-4">
      <h2>Librarian Lost Books Management</h2>
      {/* Export Button */}
      <div className="mb-2 d-flex justify-content-end">
        <Button variant="success" size="sm" onClick={exportLostBooksExcel} title="Export to Excel">
          <i className="bi bi-file-earmark-excel me-1"></i> Export to Excel
        </Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr><th>#</th><th>User</th><th>Book</th><th>Fine</th><th>Status</th><th>Reported</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {lostBooks.map((l, i) => (
              <tr key={l.id}>
                <td>{i + 1}</td>
                <td>{l.userName}</td>
                <td>{l.bookTitle}</td>
                <td>{l.fineAmount}</td>
                <td>{l.status}</td>
                <td>{l.reportedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>
                  <Button size="sm" variant="primary" className="me-2" onClick={() => handleEdit(l)}>Edit</Button>
                </td>
              </tr>
            ))}
            {lostBooks.length === 0 && <tr><td colSpan={7} className="text-center">No records.</td></tr>}
          </tbody>
        </Table>
      )}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Lost Book</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="PENDING">PENDING</option>
              <option value="PAID">PAID</option>
              <option value="WAIVED">WAIVED</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Fine Amount</Form.Label>
            <Form.Control type="number" min="0" value={fineAmount} onChange={e => setFineAmount(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdate}>
            Save
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}