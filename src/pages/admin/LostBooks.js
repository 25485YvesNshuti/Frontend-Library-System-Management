import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import studentApi from "../../api/studentApi";
import axios from "axios";
import { Table, Button, Spinner, Alert, Form, Modal } from "react-bootstrap";

export default function LostBooks() {
  const navigate = useNavigate();
  const [lostBooks, setLostBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportBookId, setReportBookId] = useState("");
  const [reportUserId, setReportUserId] = useState("");
  const [reportFineAmount, setReportFineAmount] = useState("");
  const [reportError, setReportError] = useState("");
  const [reportSuccess, setReportSuccess] = useState("");
  const [selectedLostBook, setSelectedLostBook] = useState(null);
  const [status, setStatus] = useState("");
  const [fineAmount, setFineAmount] = useState("");
  const [showAddFineModal, setShowAddFineModal] = useState(false);
  const [fineAmountInput, setFineAmountInput] = useState("");
  const [fineReasonInput, setFineReasonInput] = useState("");
  const [addFineError, setAddFineError] = useState("");
  const [addFineSuccess, setAddFineSuccess] = useState("");
  // Fines state and loading
  const [fines, setFines] = useState([]);
  const [finesLoading, setFinesLoading] = useState(true);

  // Fines API
  const fetchFines = () => {
    setFinesLoading(true);
    studentApi.getAllFinesPaged(0, 50)
      .then(data => setFines(data.content || []))
      .catch(() => setError("Failed to fetch fines."))
      .finally(() => setFinesLoading(false));
  };

  const handleShowAddFine = lb => {
    // Use userId and bookId directly from LostBookDTO
    setSelectedLostBook({
      ...lb,
      userId: lb.userId,
      bookId: lb.bookId
    });
    setFineAmountInput("");
    setFineReasonInput("");
    setAddFineError("");
    setAddFineSuccess("");
    setShowAddFineModal(true);
  };

  const handleAddFine = async () => {
    setAddFineError("");
    setAddFineSuccess("");
    if (!fineAmountInput || isNaN(fineAmountInput) || Number(fineAmountInput) <= 0) {
      setAddFineError("Enter a valid fine amount.");
      return;
    }
    if (!fineReasonInput) {
      setAddFineError("Enter a reason for the fine.");
      return;
    }
    try {
      if (!selectedLostBook || !selectedLostBook.userId || !selectedLostBook.bookId) {
        setAddFineError("Lost book record is missing user or book information.");
        return;
      }
      const payload = {
        userId: selectedLostBook.userId,
        bookId: selectedLostBook.bookId,
        amount: fineAmountInput.toString(),
        reason: fineReasonInput,
        paid: false
      };
      await studentApi.createFine(payload);
      setAddFineSuccess("Fine added successfully.");
      setShowAddFineModal(false);
      fetchLostBooks();
    } catch (err) {
      // Try to log backend error message if available
      if (err && err.message) {
        setAddFineError("Failed to add fine: " + err.message);
      } else {
        setAddFineError("Failed to add fine. Please check the details and try again.");
      }
      // Optionally log the error to the console for debugging
      // eslint-disable-next-line no-console
      console.error("Add Fine error:", err);
    }
  };

  // Use admin endpoint for lost books
  const fetchLostBooks = () => {
    setLoading(true);
    setError("");
    axios.get("/api/lost-books/paged?page=0&size=50")
      .then(res => setLostBooks(res.data.content || []))
      .catch(() => setError("Failed to fetch lost books."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLostBooks();
    fetchFines();
  }, []);

  const handleUpdateStatus = (id, status) => {
    axios.put(`/api/lost-books/${id}/status?status=${status}`)
      .then(() => { setSuccess(`Marked as ${status}`); fetchLostBooks(); })
      .catch(() => setError("Failed to update status!"));
  };

  const handleDelete = id => {
    if (!window.confirm("Delete this record?")) return;
    axios.delete(`/api/lost-books/${id}`)
      .then(() => { setSuccess("Deleted!"); fetchLostBooks(); })
      .catch(() => setError("Delete failed!"));
  };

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
      await axios.put(`/api/lost-books/${selectedLostBook.id}/status?status=${status}`);
      // Optionally update fineAmount if needed (not in your backend, so skip)
      setShowModal(false);
      setSuccess("Lost book updated.");
      fetchLostBooks();
      fetchFines();
    } catch (err) {
      setError("Update failed.");
    }
  };
  // Report Lost Book logic
  const handleReportLostBook = async () => {
    setReportError("");
    setReportSuccess("");
    if (!reportBookId || !reportUserId || !reportFineAmount) {
      setReportError("All fields are required.");
      return;
    }
    try {
      await axios.post("/api/lost-books/report", null, {
        params: {
          bookId: reportBookId,
          userId: reportUserId,
          fineAmount: reportFineAmount
        }
      });
      setReportSuccess("Lost book reported successfully.");
      setShowReportModal(false);
      setReportBookId("");
      setReportUserId("");
      setReportFineAmount("");
      fetchLostBooks();
    } catch (err) {
      setReportError("Failed to report lost book.");
    }
  };

  // Calculate summary stats
  const finesUnpaid = fines.filter(f => !f.paid).reduce((sum, f) => sum + Number(f.amount), 0);
  const finesPaid = fines.filter(f => f.paid).reduce((sum, f) => sum + Number(f.amount), 0);
  const lostBooksPaid = fines.filter(f => f.paid && f.reason && f.reason.toLowerCase() === "lost book").length;

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Lost Books Management</h2>
      <Button variant="success" className="mb-3" onClick={() => setShowReportModal(true)}>
        Report Lost Book
      </Button>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {addFineError && <Alert variant="danger">{addFineError}</Alert>}
      {addFineSuccess && <Alert variant="success">{addFineSuccess}</Alert>}
      {reportError && <Alert variant="danger">{reportError}</Alert>}
      {reportSuccess && <Alert variant="success">{reportSuccess}</Alert>}
      {/* Report Lost Book Modal */}
      <Modal show={showReportModal} onHide={() => setShowReportModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Report Lost Book</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Book ID</Form.Label>
            <Form.Control type="number" min="1" value={reportBookId} onChange={e => setReportBookId(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>User ID</Form.Label>
            <Form.Control type="number" min="1" value={reportUserId} onChange={e => setReportUserId(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Fine Amount</Form.Label>
            <Form.Control type="number" min="0" step="0.01" value={reportFineAmount} onChange={e => setReportFineAmount(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReportModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleReportLostBook}>
            Report
          </Button>
        </Modal.Footer>
      </Modal>
      {/* Summary stats */}
      <div className="mb-3">
        <strong>Fines Unpaid:</strong> {finesUnpaid} &nbsp;
        <strong>Fines Collected:</strong> {finesPaid} &nbsp;
        <strong>Lost Books Paid:</strong> {lostBooksPaid}
      </div>
      {/* Student Fines Table */}
      <h4>Student Fines</h4>
      {finesLoading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th>
              <th>Book</th>
              <th>Amount</th>
              <th>Reason</th>
              <th>Paid</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {fines.map((f, i) => (
              <tr key={f.id || i}>
                <td>{i + 1}</td>
                <td>{f.bookTitle || (f.book && f.book.title) || ""}</td>
                <td>{f.amount}</td>
                <td>{f.reason}</td>
                <td>{f.paid ? "Yes" : "No"}</td>
                <td>{f.dateApplied ? f.dateApplied.slice(0, 19).replace("T", " ") : ""}</td>
              </tr>
            ))}
            {fines.length === 0 && <tr><td colSpan={6} className="text-center">No fines.</td></tr>}
          </tbody>
        </Table>
      )}
      {/* Lost Books Table */}
      <h4 className="mt-4">Lost Books</h4>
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
                  <Button size="sm" variant="danger" onClick={() => handleDelete(l.id)}>Delete</Button>
                  <Button size="sm" variant="success" onClick={() => handleShowAddFine(l)}>Add Fine</Button>
                </td>
              </tr>
            ))}
            {lostBooks.length === 0 && <tr><td colSpan={7} className="text-center">No records.</td></tr>}
          </tbody>
        </Table>
      )}
      {/* Edit Lost Book Modal */}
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
      {/* Add Fine Modal */}
      <Modal show={showAddFineModal} onHide={() => setShowAddFineModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Fine to Lost Book</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div><strong>Lost Book:</strong> {selectedLostBook?.bookTitle} ({selectedLostBook?.userName})</div>
          <Form.Group className="mb-3">
            <Form.Label>Amount</Form.Label>
            <Form.Control type="number" min="1" value={fineAmountInput} onChange={e => setFineAmountInput(e.target.value)} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Reason</Form.Label>
            <Form.Control type="text" value={fineReasonInput} onChange={e => setFineReasonInput(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddFineModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddFine}>
            Add Fine
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}