import React, { useEffect, useState } from "react";
import studentApi from "../api/studentApi";

export default function AvailableBooks() {

  const [books, setBooks] = useState([]);
  const [apiError, setApiError] = useState(null);
  const [actionMsg, setActionMsg] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    studentApi.getAvailableBooks()
      .then(setBooks)
      .catch(err => setApiError(err.message));
  }, []);

  const handleIssue = async (bookId) => {
    setLoadingId(bookId);
    setActionMsg("");
    try {
      // You may need to get userId and dueDate from context or prompt
      // For demo, set dueDate to 14 days from now
      const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      await studentApi.issueBook(bookId, dueDate);
      setActionMsg("Book issued successfully!");
    } catch (err) {
      setActionMsg("Issue failed: " + err.message);
    }
    setLoadingId(null);
  };

  const handleReserve = async (bookId) => {
    setLoadingId(bookId);
    setActionMsg("");
    try {
      // For demo, set expiresAt to 7 days from now
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      await studentApi.reserveBook(bookId, expiresAt);
      setActionMsg("Book reserved successfully!");
    } catch (err) {
      setActionMsg("Reservation failed: " + err.message);
    }
    setLoadingId(null);
  };

  return (
    <div className="mb-4">
      <h5>Available Books</h5>
      {apiError && <div className="alert alert-danger">{apiError}</div>}
      {actionMsg && <div className="alert alert-info">{actionMsg}</div>}
      <ul className="list-group">
        {books.map(book => (
          <li className="list-group-item d-flex justify-content-between align-items-center" key={book.id}>
            <span>
              {book.title} by {book.author} ({book.categoryName}) - Copies: {book.availableCopies}/{book.totalCopies}
            </span>
            <span>
              <button className="btn btn-success btn-sm me-2" disabled={loadingId === book.id || book.availableCopies === 0} onClick={() => handleIssue(book.id)}>
                {loadingId === book.id ? "Issuing..." : "Issue"}
              </button>
              <button className="btn btn-primary btn-sm" disabled={loadingId === book.id} onClick={() => handleReserve(book.id)}>
                {loadingId === book.id ? "Reserving..." : "Reserve"}
              </button>
            </span>
          </li>
        ))}
        {books.length === 0 && <li className="list-group-item text-center">No available books.</li>}
      </ul>
    </div>
  );
}