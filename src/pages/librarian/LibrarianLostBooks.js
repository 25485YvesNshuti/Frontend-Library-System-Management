import React, { useEffect, useState } from "react";
import studentApi, { LostBookStatus } from "../../api/studentApi";
import { Table, Button, Form, Alert, Spinner } from "react-bootstrap";

export default function LibrarianLostBooks() {
  const [lostBooks, setLostBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusUpdate, setStatusUpdate] = useState({});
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

  const handleUpdateStatus = async (id) => {
    setUpdatingId(id);
    setError("");
    setSuccess("");
    try {
      await studentApi.updateLostBookStatus(id, statusUpdate[id]);
      setSuccess("Status updated!");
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
              <th>#</th>
              <th>Book Title</th>
              <th>User</th>
              <th>Reported At</th>
              <th>Fine Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lostBooks.map((lb, i) => (
              <tr key={lb.id}>
                <td>{i + 1}</td>
                <td>{lb.bookTitle}</td>
                <td>{lb.userName}</td>
                <td>{lb.reportedAt?.slice(0, 19).replace('T', ' ')}</td>
                <td>{lb.fineAmount}</td>
                <td>
                  <Form.Select
                    value={statusUpdate[lb.id] || lb.status}
                    onChange={e => handleStatusChange(lb.id, e.target.value)}
                    disabled={updatingId === lb.id}
                  >
                    {Object.values(LostBookStatus).map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </Form.Select>
                </td>
                <td>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleUpdateStatus(lb.id)}
                    disabled={updatingId === lb.id}
                  >
                    Update
                  </Button>{" "}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(lb.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {lostBooks.length === 0 && <tr><td colSpan={7} className="text-center">No lost books.</td></tr>}
          </tbody>
        </Table>
      )}
    </div>
  );
}
