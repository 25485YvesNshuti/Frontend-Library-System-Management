import React, { useEffect, useState, useContext } from "react";
import studentApi from "../../api/studentApi";
import { AuthContext } from "../../contexts/AuthContext";
import { Table, Spinner, Alert, Pagination, Button } from "react-bootstrap";
import { Form } from "react-bootstrap";

export default function MyIssuedBooks() {
  const [renewLoadingId, setRenewLoadingId] = useState(null);
  const [renewMsg, setRenewMsg] = useState("");
  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [borrowLoading, setBorrowLoading] = useState(false);
  const { user } = useContext(AuthContext);
  const [issued, setIssued] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [borrowError, setBorrowError] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      studentApi.getMyIssuedBooks(page, size),
      studentApi.getAvailableBooks()
    ])
      .then(([issuedRes, booksRes]) => {
        setIssued(issuedRes.content || []);
        setTotalPages(issuedRes.totalPages || 1);
        setBooks(booksRes || []);
      })
      .catch(() => setError("Failed to fetch issued books or available books."))
      .finally(() => setLoading(false));
  }, [user, page, size]);

  // Count active (ISSUED or OVERDUE) books
  const activeIssuedCount = issued.filter(b => b.status === "ISSUED" || b.status === "OVERDUE").length;

  // Borrow handler for UI
  const handleBorrow = async (e) => {
    e.preventDefault();
    setBorrowError("");
    setBorrowLoading(true);
    setError("");
    if (!selectedBookId || !dueDate) {
      setBorrowError("Please select a book and due date.");
      setBorrowLoading(false);
      return;
    }
    try {
      await studentApi.issueBook(Number(selectedBookId), dueDate);
      setSelectedBookId("");
      setDueDate("");
      setError("");
      setBorrowError("");
      setRenewMsg("");
      setTimeout(() => setError(""), 3000);
      setError("Book borrowed successfully!");
      // Refresh issued books
      const issuedRes = await studentApi.getMyIssuedBooks(page, size);
      setIssued(issuedRes.content || []);
      setTotalPages(issuedRes.totalPages || 1);
    } catch (err) {
      if (err.message && typeof err.message === "string" && err.message.includes("maximum number of books")) {
        setBorrowError("You have already borrowed the maximum number of books (3). Return a book before borrowing another.");
      } else if (err.message && typeof err.message === "string" && err.message.includes("Book not found")) {
        setBorrowError("Book not found. Please select a valid book.");
      } else {
        setBorrowError("Failed to borrow book. " + (err.message || ""));
      }
    }
    setBorrowLoading(false);
  };

  // Renew handler
  const handleRenew = async (issuedBookId) => {
    setRenewLoadingId(issuedBookId);
    setRenewMsg("");
    try {
      // For demo, set newDueDate to 7 days after current dueDate
      const book = issued.find(b => b.id === issuedBookId);
      if (!book) {
        setRenewMsg("Issued book not found.");
        setRenewLoadingId(null);
        return;
      }
      const dateObj = new Date(new Date(book.dueDate).getTime() + 7 * 24 * 60 * 60 * 1000);
      // Format as 'YYYY-MM-DDTHH:mm:ss'
      const pad = n => n.toString().padStart(2, '0');
      const newDueDate = `${dateObj.getFullYear()}-${pad(dateObj.getMonth()+1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}:${pad(dateObj.getSeconds())}`;
      await studentApi.requestRenewal(issuedBookId, newDueDate);
      setRenewMsg("Renewal request sent!");
    } catch (err) {
      setRenewMsg("Failed to request renewal. " + (err.message || ""));
    }
    setRenewLoadingId(null);
  };

  const handlePageChange = (p) => setPage(p);

  return (
    <div className="container mt-4">
      <h2>My Issued Books</h2>
      {error && <Alert variant="success" onClose={() => setError("")} dismissible>{error}</Alert>}
      {borrowError && <Alert variant="warning" onClose={() => setBorrowError("")} dismissible>{borrowError}</Alert>}
      {renewMsg && <Alert variant="info" onClose={() => setRenewMsg("")} dismissible>{renewMsg}</Alert>}
      {/* Borrow Book Form */}
      <Form onSubmit={handleBorrow} className="mb-3">
        <Form.Group className="mb-2">
          <Form.Label>Book</Form.Label>
          <Form.Select value={selectedBookId} onChange={e => setSelectedBookId(e.target.value)} required disabled={activeIssuedCount >= 3}>
            <option value="">Select Book</option>
            {books.filter(b => b.availableCopies > 0).map(book => (
              <option key={book.id} value={book.id}>
                {book.title} by {book.author} ({book.categoryName}) - Available: {book.availableCopies}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Due Date</Form.Label>
          <Form.Control type="datetime-local" value={dueDate} onChange={e => setDueDate(e.target.value)} required disabled={activeIssuedCount >= 3} />
        </Form.Group>
        <Button type="submit" disabled={activeIssuedCount >= 3 || borrowLoading || books.length === 0}>Borrow</Button>
        {activeIssuedCount >= 3 && <span className="text-danger ms-2">You have reached the maximum of 3 borrowed books.</span>}
      </Form>
      {loading ? <Spinner animation="border" /> : (
        <>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>#</th><th>Book</th><th>Issued</th>
                <th>Due</th><th>Status</th><th>Returned</th>
              </tr>
            </thead>
            <tbody>
              {issued.map((b, i) => (
                <tr key={b.id}>
                  <td>{i + 1 + (page * size)}</td>
                  <td>{b.bookTitle}</td>
                  <td>{b.issuedAt?.slice(0, 19).replace("T", " ")}</td>
                  <td>{b.dueDate?.slice(0, 19).replace("T", " ")}</td>
                  <td>{b.status}</td>
                  <td>{b.returnedAt?.slice(0, 19).replace("T", " ") || "-"}</td>
                  <td>
                    {b.status === "ISSUED" && (
                      <Button size="sm" variant="info" disabled={renewLoadingId === b.id} onClick={() => handleRenew(b.id)}>
                        {renewLoadingId === b.id ? "Requesting..." : "Renew"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
              {issued.length === 0 && <tr><td colSpan={6} className="text-center">No issued books.</td></tr>}
            </tbody>
          </Table>
          {/* Pagination */}
          <Pagination>
            {[...Array(totalPages)].map((_, idx) => (
              <Pagination.Item key={idx} active={idx === page} onClick={() => handlePageChange(idx)}>
                {idx + 1}
              </Pagination.Item>
            ))}
          </Pagination>
        </>
      )}
    </div>
  );
}