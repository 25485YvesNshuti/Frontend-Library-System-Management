import React, { useEffect, useState } from "react";
import studentApi, { LostBookStatus } from "../../api/studentApi";
import { Table, Button, Form, Alert, Spinner } from "react-bootstrap";

export default function AdminLostBooks() {
  const [lostBooks, setLostBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusUpdate, setStatusUpdate] = useState({});
  const [fineAmountUpdate, setFineAmountUpdate] = useState({});
  const [filterStatus, setFilterStatus] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchLostBooks = async () => {
    setLoading(true);
    try {
      let data;
      if (filterStatus) {
        data = await studentApi.getLostBooksByStatus(filterStatus);
      } else {
        data = await studentApi.getAllLostBooks();
      }
      setLostBooks(data.content || []);
    } catch (err) {
      setError("Failed to fetch lost books.");
    }
    setLoading(false);
  };

  useEffect(() => { fetchLostBooks(); }, [filterStatus]);

  const handleStatusChange = (id, value) => {
    setStatusUpdate({ ...statusUpdate, [id]: value });
  };

  const handleFineChange = (id, value) => {
    setFineAmountUpdate({ ...fineAmountUpdate, [id]: value });
  };

  const handleUpdateStatus = async (id) => {
    setUpdatingId(id);
    setError("");
    setSuccess("");
    try {
      const status = statusUpdate[id];
      if (!status || !Object.values(LostBookStatus).includes(status)) {
        setError("Please select a valid status.");
        setUpdatingId(null);
        return;
      }
      const fineAmount = fineAmountUpdate[id];
      if (fineAmount !== undefined && fineAmount !== "") {
        await studentApi.updateLostBookFine(id, fineAmount);
        // Create a fine record for the student who lost the book
        const book = lostBooks.find(b => b.id === id);
        if (book) {
          await studentApi.createFine({
            userId: book.userId,
            bookId: book.bookId,
            amount: fineAmount,
            reason: "Lost Book Fine"
          });
        }
      }
      await studentApi.updateLostBookStatus(id, status);
      setSuccess("Status and fine updated!");
      fetchLostBooks();
    } catch (err) {
      setError(err.message);
    }
    setUpdatingId(null);
  };

  const handleDelete = async (id) => {
    setError("");
    setSuccess("");
    try {
      await studentApi.deleteLostBook(id);
      setSuccess("Lost book record deleted!");
      fetchLostBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2>All Lost Books</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <Form.Select
        className="mb-3"
        value={filterStatus}
        onChange={e => setFilterStatus(e.target.value)}
      >
        <option value="">All Statuses</option>
        {Object.values(LostBookStatus).map(status => (
          <option key={status} value={status}>{status}</option>
        ))}
      </Form.Select>
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Book Title</th>
              <th>User</th>
              <th>Reported At</th>
              <th>Status</th>
              <th>Fine Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lostBooks.map(book => (
              <tr key={book.id}>
                <td>{book.bookTitle}</td>
                <td>{book.userName}</td>
                <td>{new Date(book.reportedAt).toLocaleString()}</td>
                <td>
                  <Form.Select
                    value={statusUpdate[book.id] !== undefined ? statusUpdate[book.id] : book.status}
                    onChange={e => handleStatusChange(book.id, e.target.value)}
                  >
                    {Object.values(LostBookStatus).map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </Form.Select>
                </td>
                <td>
                  <Form.Control
                    type="number"
                    min="0"
                    step="0.01"
                    value={fineAmountUpdate[book.id] || book.fineAmount || ""}
                    onChange={e => handleFineChange(book.id, e.target.value)}
                    placeholder="Enter fine amount"
                  />
                </td>
                <td>
                  <Button
                    variant="success"
                    size="sm"
                    disabled={updatingId === book.id || !(statusUpdate[book.id] || book.status)}
                    onClick={() => handleUpdateStatus(book.id)}
                  >
                    {updatingId === book.id ? <Spinner animation="border" size="sm" /> : "Update"}
                  </Button>{' '}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(book.id)}
                  >Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
