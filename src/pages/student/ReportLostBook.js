import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Form, Button, Alert, Table, Modal, Spinner } from "react-bootstrap";

const StudentReportLostBook = () => {
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState("");
  const [fineAmount, setFineAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [myLostBooks, setMyLostBooks] = useState([]);
  const [myFines, setMyFines] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    studentApi.getAvailableBooks().then(setBooks);
    fetchMyLostBooks();
    fetchMyFines();
  }, []);

  const fetchMyLostBooks = async () => {
    setLoading(true);
    try {
      const data = await studentApi.getMyLostBooks(localStorage.getItem("token"));
      setMyLostBooks(data);
    } catch (err) {
      setError("Failed to fetch lost books.");
    }
    setLoading(false);
  };

  const fetchMyFines = async () => {
    try {
      const data = await studentApi.getMyFines(0, 50);
      setMyFines(data.content || []);
    } catch (err) {
      setError("Failed to fetch fines.");
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!selectedBook || !fineAmount) {
      setError("Select a book and enter fine amount.");
      return;
    }
    try {
      const userId = localStorage.getItem("userId");
      await studentApi.reportLostBook(selectedBook, userId, fineAmount);
      setSuccess("Lost book reported successfully.");
      setSelectedBook("");
      setFineAmount("");
      fetchMyLostBooks();
      fetchMyFines();
    } catch (err) {
      setError("Failed to report lost book.");
    }
  };

  return (
    <div className="container mt-4">
      <h2>Report Lost Book</h2>
      <Form onSubmit={handleSubmit} className="mb-4">
        <Form.Group className="mb-3">
          <Form.Label>Book</Form.Label>
          <Form.Select value={selectedBook} onChange={e => setSelectedBook(e.target.value)} required>
            <option value="">Select a book...</option>
            {books.map(book => (
              <option key={book.id} value={book.id}>{book.title}</option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Fine Amount</Form.Label>
          <Form.Control type="number" min="0" value={fineAmount} onChange={e => setFineAmount(e.target.value)} required />
        </Form.Group>
        <Button type="submit" variant="primary">Report Lost Book</Button>
      </Form>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <h4>My Lost Books</h4>
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr><th>#</th><th>Book</th><th>Reported At</th><th>Fine Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {myLostBooks.map((lb, i) => (
              <tr key={lb.id}>
                <td>{i + 1}</td>
                <td>{lb.bookTitle}</td>
                <td>{lb.reportedAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{lb.fineAmount}</td>
                <td>{lb.status}</td>
              </tr>
            ))}
            {myLostBooks.length === 0 && <tr><td colSpan={5} className="text-center">No lost books reported.</td></tr>}
          </tbody>
        </Table>
      )}
      <h4>My Fines</h4>
      <Table striped bordered hover>
        <thead>
          <tr><th>#</th><th>Book</th><th>Amount</th><th>Reason</th><th>Paid</th><th>Date</th></tr>
        </thead>
        <tbody>
          {myFines.map((f, i) => (
            <tr key={f.id}>
              <td>{i + 1}</td>
              <td>{f.bookTitle}</td>
              <td>{f.amount}</td>
              <td>{f.reason}</td>
              <td>{f.paid ? "Yes" : "No"}</td>
              <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
            </tr>
          ))}
          {myFines.length === 0 && <tr><td colSpan={6} className="text-center">No fines found.</td></tr>}
        </tbody>
      </Table>
    </div>
  );
};

export default StudentReportLostBook;
