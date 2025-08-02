import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Button, Modal, Form, Alert, Spinner } from "react-bootstrap";

export default function StudentLostBooks() {
  const [lostBooks, setLostBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sending, setSending] = useState(false);


  const fetchLostBooks = async () => {
    setLoading(true);
    try {
      const data = await studentApi.getMyLostBooksPaged(0, 50);
      setLostBooks(data.content || []);
    } catch (err) {
      setError("Failed to fetch lost books.");
    }
    setLoading(false);
  };

  const fetchIssuedBooks = async () => {
    try {
      const data = await studentApi.getMyIssuedBooks(0, 50);
      setIssuedBooks(data.content || []);
    } catch (err) {
      setError("Failed to fetch issued books.");
    }
  };

  useEffect(() => {
    fetchLostBooks();
    fetchIssuedBooks();
  }, []);

  const handleReport = async e => {
    e.preventDefault();
    setSending(true);
    setError("");
    setSuccess("");
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      await studentApi.reportLostBook(selectedBookId, user.id, 0); // Student does NOT set fine
      setSuccess("Lost book reported! Awaiting admin/librarian fine assignment.");
      setShowModal(false);
      setSelectedBookId("");
      fetchLostBooks();
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  };

  return (
    <div className="container mt-4">
      <h2>My Lost Books</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <Button className="mb-3" onClick={() => setShowModal(true)}>Report Lost Book</Button>
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th>
              <th>Book Title</th>
              <th>Reported At</th>
              <th>Fine Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {lostBooks.map((lb, i) => (
              <tr key={lb.id}>
                <td>{i + 1}</td>
                <td>{lb.bookTitle}</td>
                <td>{lb.reportedAt?.slice(0, 19).replace('T', ' ')}</td>
                <td>{lb.fineAmount}</td>
                <td>{lb.status}</td>
              </tr>
            ))}
            {lostBooks.length === 0 && <tr><td colSpan={5} className="text-center">No lost books.</td></tr>}
          </tbody>
        </Table>
      )}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton><Modal.Title>Report Lost Book</Modal.Title></Modal.Header>
        <Modal.Body>
          {issuedBooks.length === 0 ? (
            <Alert variant="info">
              You have no issued books to report as lost.<br/>
              {localStorage.getItem("token") ? null : <span style={{color:'red'}}>No token found. Please log in.</span>}
            </Alert>
          ) : (
          <Form onSubmit={handleReport}>
            <Form.Group className="mb-3">
              <Form.Label>Select Book</Form.Label>
              <Form.Select
                value={selectedBookId}
                onChange={e => setSelectedBookId(e.target.value)}
                required
              >
                <option value="">-- Select --</option>
                {Array.from(new Map(issuedBooks.filter(b => b.status === "ISSUED").map(b => [b.bookId, b])).values()).map(book => (
                  <option key={book.bookId} value={book.bookId}>{book.bookTitle}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Button type="submit" disabled={sending || !selectedBookId}>
              {sending ? <Spinner size="sm" animation="border" /> : "Report"}
            </Button>
          </Form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
