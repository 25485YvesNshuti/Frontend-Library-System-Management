import React, { useState, useEffect } from "react";
import studentApi, { reportLostBook } from "../../api/studentApi";

export default function StudentReportLostBook() {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [selectedBookTitle, setSelectedBookTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchIssuedBooks = async () => {
      try {
        const token = localStorage.getItem("token");
        const books = await studentApi.getIssuedBooks(token);
        setIssuedBooks(books);
      } catch (err) {
        setError("Failed to load issued books.");
      }
    };
    fetchIssuedBooks();
  }, []);

  const handleBookChange = (e) => {
    const bookId = e.target.value;
    setSelectedBookId(bookId);
    const book = issuedBooks.find(b => b.id.toString() === bookId);
    setSelectedBookTitle(book ? book.title : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const userId = JSON.parse(localStorage.getItem("user")).id;
      await reportLostBook(selectedBookId, userId, 0); // Student does NOT set fine
      setSuccess("Lost book reported successfully. Awaiting admin/librarian fine assignment.");
      setSelectedBookId("");
    } catch (err) {
      setError(err.message || "Failed to report lost book.");
    }
    setLoading(false);
  };

  return (
    <div className="container mt-4">
      <h2>Report Lost Book</h2>
      <form onSubmit={handleSubmit} className="mb-3">
        <div className="mb-3">
          <label htmlFor="book" className="form-label">Select Book</label>
          <select
            id="book"
            className="form-select"
            value={selectedBookId}
            onChange={handleBookChange}
            required
          >
            <option value="">-- Select --</option>
            {issuedBooks.map(book => (
              <option key={book.id} value={book.id}>
                {book.title}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Reporting..." : "Report Lost Book"}
        </button>
      </form>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
    </div>
  );
}
