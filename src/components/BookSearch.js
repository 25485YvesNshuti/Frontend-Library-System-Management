import React, { useState, useEffect, useContext } from "react";
import { getStudentIssuedBooks, getAvailableBooks, issueBook } from "../api/studentApi";
import { AuthContext } from "../contexts/AuthContext";

export default function BookSearch() {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [issuedLoading, setIssuedLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [actionMsg, setActionMsg] = useState("");
  const [loadingId, setLoadingId] = useState(null);
  const [activeIssuedCount, setActiveIssuedCount] = useState(0);
  const [borrowError, setBorrowError] = useState("");
  const [availableBooks, setAvailableBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const { user } = useContext(AuthContext);

  // Fetch student's active issued books count and available books on mount
  useEffect(() => {
    // Fetch student's issued books
    setIssuedLoading(true);
    getStudentIssuedBooks()
      .then(books => {
        setIssuedBooks(books || []);
        setIssuedLoading(false);
      })
      .catch(() => {
        setIssuedBooks([]);
        setIssuedLoading(false);
      });
    getStudentIssuedBooks()
      .then(books => {
        const count = (books || []).filter(b => b.status === "ISSUED" || b.status === "OVERDUE").length;
        setActiveIssuedCount(count);
      })
      .catch(() => setActiveIssuedCount(0));
    getAvailableBooks()
      .then(books => {
        if (Array.isArray(books)) {
          setAvailableBooks(books);
        } else {
          setAvailableBooks([]);
        }
      })
      .catch(() => setAvailableBooks([]));
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setApiError(null);
    setActionMsg("");
    try {
      const books = await getAvailableBooks();
      let filtered = books;
      if (keyword.trim()) {
        filtered = books.filter(b =>
          b.title.toLowerCase().includes(keyword.toLowerCase()) ||
          (b.author && b.author.toLowerCase().includes(keyword.toLowerCase())) ||
          (b.categoryName && b.categoryName.toLowerCase().includes(keyword.toLowerCase()))
        );
      }
      setResults(filtered);
    } catch (err) {
      setApiError(err.message);
    }
    setLoading(false);
  };

  const handleIssue = async () => {
    if (!selectedBookId) {
      setBorrowError("Please select a book to issue.");
      return;
    }
    // Check if selected book is available
    const bookToBorrow = availableBooks.find(b => String(b.id) === String(selectedBookId));
    if (!bookToBorrow || bookToBorrow.availableCopies <= 0) {
      setBorrowError("Selected book is not available to borrow.");
      return;
    }
    setLoadingId(selectedBookId);
    setActionMsg("");
    setBorrowError("");
    try {
      const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      await issueBook(selectedBookId, dueDate);
      setActionMsg("Book issued successfully!");
      // Update activeIssuedCount after successful borrow
      const books = await getStudentIssuedBooks();
      setIssuedBooks(books || []);
      const count = (books || []).filter(b => b.status === "ISSUED" || b.status === "OVERDUE").length;
      setActiveIssuedCount(count);
    } catch (err) {
      let msg = "";
      if (err && err.message) {
        try {
          const parsed = JSON.parse(err.message);
          msg = parsed.message || err.message;
        } catch {
          msg = err.message;
        }
      } else {
        msg = "Unknown error";
      }
      if (msg.includes("maximum number of books")) {
        setBorrowError("You have already borrowed the maximum number of books (3). Return a book before borrowing another.");
      } else if (msg.toLowerCase().includes("no borrowing privileges")) {
        setBorrowError("You do not have borrowing privileges. Please contact the library staff.");
      } else if (msg.toLowerCase().includes("not found")) {
        setBorrowError("Your student account could not be found. Please contact support.");
      } else {
        setBorrowError("Issue failed: " + msg);
      }
    }
    setLoadingId(null);
  };

  const handleReserve = async (bookId) => {
    setLoadingId(bookId);
    setActionMsg("");
    try {
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      await studentApi.reserveBook(bookId, expiresAt);
      setActionMsg("Book reserved successfully!");
    } catch (err) {
      setActionMsg("Reservation failed: " + err.message);
    }
    setLoadingId(null);
  };

  // Show search box and dropdown for available books or search results
  const booksToShow = (results.length > 0 || keyword.trim()) ? results : availableBooks;
  return (
    <div className="mb-4">
      <h5>Borrow Book</h5>
      <form className="mb-3" onSubmit={handleSearch}>
        <input
          type="text"
          className="form-control mb-2"
          placeholder="Search by title, author, or category..."
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>
      {/* Debug output for diagnostics */}
      <pre style={{background:'#f8f9fa', color:'#333', fontSize:'0.9em', padding:'8px', borderRadius:'4px'}}>
        availableBooks: {JSON.stringify(availableBooks, null, 2)}
        results: {JSON.stringify(results, null, 2)}
        apiError: {apiError}
      </pre>
      {apiError && <div className="alert alert-danger">API Error: {apiError}</div>}
      {booksToShow.length > 0 ? (
        <div className="mb-3">
          <label htmlFor="bookDropdown" className="form-label">Select a book to issue:</label>
          <select
            id="bookDropdown"
            className="form-select"
            value={selectedBookId}
            onChange={e => setSelectedBookId(e.target.value)}
            disabled={activeIssuedCount >= 3}
          >
            <option value="">-- Select a book --</option>
            {booksToShow.filter(book => book.availableCopies > 0).map(book => (
              <option key={book.id} value={book.id}>
                {book.title} by {book.author} ({book.categoryName}) - Available: {book.availableCopies}
              </option>
            ))}
          </select>
          <button
            className="btn btn-success mt-2"
            disabled={!selectedBookId || activeIssuedCount >= 3 || loadingId === selectedBookId}
            onClick={handleIssue}
          >
            {loadingId === selectedBookId ? "Issuing..." : "Issue Book"}
          </button>
        </div>
      ) : (
        <div className="alert alert-info">No books available to borrow.</div>
      )}
      {borrowError && <div className="alert alert-warning">{borrowError}</div>}
      {actionMsg && <div className="alert alert-info">{actionMsg}</div>}
      {activeIssuedCount >= 3 && <div className="text-danger mt-2">You have reached the maximum of 3 borrowed books. Return a book to borrow another.</div>}

      <h5 className="mt-4">My Borrowed Books</h5>
      {issuedLoading ? <div><Spinner animation="border" size="sm" /> Loading...</div> : (
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>#</th>
              <th>Book</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Returned</th>
            </tr>
          </thead>
          <tbody>
            {issuedBooks.map((b, i) => (
              <tr key={b.id}>
                <td>{i + 1}</td>
                <td>{b.bookTitle}</td>
                <td>{b.dueDate?.slice(0,19).replace('T',' ')}</td>
                <td>{b.status}</td>
                <td>{b.returnedAt?.slice(0,19).replace('T',' ') || "-"}</td>
              </tr>
            ))}
            {issuedBooks.length === 0 && <tr><td colSpan={5} className="text-center">No borrowed books.</td></tr>}
          </tbody>
        </table>
      )}
    </div>
  );
}