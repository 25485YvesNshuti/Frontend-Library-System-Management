

import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import { Table, Button, Spinner, Alert, Form, Modal } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";

// Helper to get user role from localStorage (assuming it's stored as 'role')
function getRole() {
  return localStorage.getItem("role") || "STUDENT";
}

export default function Fines() {
  // Admin sidebar/menu with icons
  const adminMenu = [
    { label: "Dashboard", icon: "bi-speedometer2", path: "/admin/dashboard" },
    { label: "Users", icon: "bi-people", path: "/admin/users" },
    { label: "Students", icon: "bi-person-circle", path: "/admin/students" },
    { label: "Books", icon: "bi-book", path: "/admin/books" },
    { label: "Categories", icon: "bi-tags", path: "/admin/categories" },
    { label: "Issued Books", icon: "bi-journal-check", path: "/admin/issued-books" },
    { label: "Renewals", icon: "bi-arrow-repeat", path: "/admin/renewals" },
    { label: "Reservations", icon: "bi-bookmark-check", path: "/admin/reservations" },
    { label: "Lost Books", icon: "bi-exclamation-circle", path: "/admin/lost-books" },
    { label: "Fines", icon: "bi-cash-coin", path: "/admin/fines" },
    { label: "Notifications", icon: "bi-bell", path: "/admin/notifications" },
  ];
  const [showAddModal, setShowAddModal] = useState(false);
  const [lostBooks, setLostBooks] = useState([]);
  const [selectedLostBook, setSelectedLostBook] = useState("");
  const [newFineAmount, setNewFineAmount] = useState("");
  const [newFineReason, setNewFineReason] = useState("");
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedFine, setSelectedFine] = useState(null);
  const [amount, setAmount] = useState("");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const role = getRole();
  const navigate = useNavigate();

  // Fetch users for admin/librarian
  useEffect(() => {
    if (role !== "STUDENT") {
      fetch("http://localhost:8080/api/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      })
        .then(res => res.json())
        .then(data => setUsers(data.content || data || []))
        .catch(() => setUsers([]));
    }
  }, [role]);

  // Fetch lost books for fine assignment, filtered by selected user
  useEffect(() => {
    if (showAddModal) {
      if (role !== "STUDENT" && selectedUser) {
        studentApi.getLostBooksByUser(selectedUser, 0, 50)
          .then(data => setLostBooks(data.content || []))
          .catch(() => setLostBooks([]));
      } else if (role === "STUDENT") {
        studentApi.getAllLostBooks(0, 50)
          .then(data => setLostBooks(data.content || []))
          .catch(() => setLostBooks([]));
      } else {
        setLostBooks([]);
      }
    }
  }, [showAddModal, selectedUser]);

  // Fetch fines based on role
  const fetchFines = () => {
    setLoading(true);
    setError("");
    if (role === "STUDENT" || (role === "ADMIN" && !selectedUser)) {
      // Student or admin viewing their own fines
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setFines([]);
        setLoading(false);
        return;
      }
      studentApi.getMyFines(localStorage.getItem("token"))
        .then(data => {
          // Debug: log the response
          console.log("getMyFines response", data);
          setFines(data.content || data || []);
        })
        .catch(() => setError("Failed to fetch fines."))
        .finally(() => setLoading(false));
    } else if (selectedUser) {
      // Admin/librarian managing another user
      studentApi.getFinesByUser(selectedUser, 0, 50)
        .then(data => {
          // Debug: log the response
          console.log("getFinesByUser response", data);
          setFines(data.content || data || []);
        })
        .catch(() => setError("Failed to fetch fines."))
        .finally(() => setLoading(false));
    } else {
      setFines([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role === "STUDENT" || (role !== "STUDENT" && selectedUser)) {
      fetchFines();
    }
  }, [role, selectedUser]);

  const handleAddFine = async () => {
    if (!selectedLostBook || !newFineAmount) {
      setError("Select a lost book and enter amount.");
      return;
    }
    // Ensure selectedLostBook is a number
    const lostBookIdNum = Number(selectedLostBook);
    if (isNaN(lostBookIdNum)) {
      setError("Invalid lost book selection.");
      return;
    }
    try {
      // Find the lost book object by numeric ID
      const lostBookObj = lostBooks.find(lb => Number(lb.id) === lostBookIdNum);
      if (!lostBookObj) {
        setError("Lost book not found.");
        return;
      }
      let fineData = {
        lostBookId: lostBookIdNum,
        userId: Number(lostBookObj.userId),
        bookId: Number(lostBookObj.bookId),
        amount: Number(newFineAmount),
        reason: newFineReason
      };
      // Debug log for troubleshooting
      console.log("Submitting fine:", fineData);
      await studentApi.createFine(fineData);
      setShowAddModal(false);
      setSuccess("Fine added!");
      // Wait 1 second before fetching fines to allow backend commit
      setTimeout(() => {
        fetchFines();
        setTimeout(() => {
          console.log("Fines after add:", fines);
        }, 500);
      }, 1000);
      setSelectedLostBook("");
      setNewFineAmount("");
      setNewFineReason("");
    } catch (err) {
      setError("Failed to add fine.");
    }
  };

  const handleMarkPaid = fineId => {
    studentApi.markFinePaid(fineId)
      .then(() => {
        setSuccess("Marked as paid!");
        setTimeout(() => {
          fetchFines();
        }, 500);
      })
      .catch(() => setError("Failed to mark as paid!"));
  };

  const handleDelete = fineId => {
    if (!window.confirm("Delete this fine?")) return;
    studentApi.deleteFine(fineId)
      .then(() => { setSuccess("Deleted!"); fetchFines(); })
      .catch(() => setError("Delete failed!"));
  };

  const handleEdit = fine => {
    setSelectedFine(fine);
    setAmount(fine.amount);
    setShowModal(true);
  };

  const handleUpdate = async () => {
    try {
      await studentApi.updateFine(selectedFine.id, { ...selectedFine, amount });
      setShowModal(false);
      setSuccess("Fine updated!");
      fetchFines();
    } catch (err) {
      setError("Update failed!");
    }
  };

  // Always show all fines matching search, including amount 0
  const filteredFines = fines.filter(fine =>
    (fine.bookTitle?.toLowerCase().includes(search.toLowerCase()) ||
    fine.userName?.toLowerCase().includes(search.toLowerCase()))
  );

  // For students, show unpaid, paid, and waived fines
  const unpaidFines = filteredFines.filter(f => !f.paid && !f.waived);
  const paidFines = filteredFines.filter(f => f.paid && !f.waived);
  const waivedFines = filteredFines.filter(f => f.waived);

  // Waive fine handler (admin only)
  const handleWaive = fineId => {
    studentApi.waiveFine(fineId)
      .then(() => {
        setSuccess("Fine waived!");
        setTimeout(() => {
          fetchFines();
        }, 500);
      })
      .catch(() => setError("Failed to waive fine!"));
  };

  return (
    <div className="row">
      {/* Sidebar */}
      <div className="col-md-3 col-lg-2 d-none d-md-block bg-light sidebar p-0" style={{ minHeight: "100vh", borderRight: "1px solid #eee" }}>
        <div className="sidebar-sticky pt-3">
          <h5 className="text-center mb-4 mt-3 fw-bold">Library Admin</h5>
          <ul className="nav flex-column">
            {adminMenu.map(item => (
              <li className="nav-item" key={item.label}>
                <Link to={item.path} className={`nav-link${window.location.pathname === item.path ? ' active text-primary fw-bold' : ''}`}> 
                  <i className={`bi ${item.icon} me-2`}></i> {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* Main content */}
      <div className="col-md-9 col-lg-10">
        <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2 className="mb-4 text-primary fw-bold">Fines Management</h2>
      {role !== "STUDENT" && (
        <div className="mb-4 p-3 bg-light rounded shadow-sm">
          <h5 className="mb-2">Select Student</h5>
          <Form.Group>
            <Form.Select
              value={selectedUser}
              onChange={e => setSelectedUser(e.target.value)}
              aria-label="Select student for fine management"
            >
              <option value="">Select a student...</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
              ))}
            </Form.Select>
            <Form.Text className="text-muted">Choose a student to view or add fines.</Form.Text>
          </Form.Group>
        </div>
      )}
      {role === "STUDENT" || (role !== "STUDENT" && selectedUser) ? (
        <div className="mb-3">
          <Button variant="success" size="lg" onClick={() => setShowAddModal(true)}>
            <i className="bi bi-plus-circle me-2"></i> Add Fine to Lost Book
          </Button>
        </div>
      ) : null}
      <Form.Group className="mb-4">
        <Form.Label>Search Fines</Form.Label>
        <Form.Control
          type="text"
          placeholder="Search by book or user..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </Form.Group>
      {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
      {success && <Alert variant="success" className="mb-3">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <div>
          <div className="mb-2">
            <strong>Total Fines:</strong> {filteredFines.reduce((sum, f) => sum + (Number(f.amount) || 0), 0)}
            {"  "}
            <strong>Total Unpaid:</strong> {unpaidFines.reduce((sum, f) => sum + (Number(f.amount) || 0), 0)}
            {"  "}
            <strong>Total Waived:</strong> {waivedFines.reduce((sum, f) => sum + (Number(f.amount) || 0), 0)}
          </div>
          {/* Student view: unpaid, paid, and waived fines */}
          {role === "STUDENT" && (
            <>
              <h5>Fines to be Paid</h5>
              <Table striped bordered hover>
                <thead>
                  <tr><th>#</th><th>Book</th><th>Amount</th><th>Reason</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {unpaidFines.map((f, i) => (
                    <tr key={f.id} style={{ background: '#ffeaea' }}>
                      <td>{i + 1}</td>
                      <td>{f.bookTitle}</td>
                      <td>{f.amount}</td>
                      <td>{f.reason}</td>
                      <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                    </tr>
                  ))}
                  {unpaidFines.length === 0 && <tr><td colSpan={5} className="text-center">No unpaid fines.</td></tr>}
                </tbody>
              </Table>
              <h5>Paid Fines</h5>
              <Table striped bordered hover>
                <thead>
                  <tr><th>#</th><th>Book</th><th>Amount</th><th>Reason</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {paidFines.map((f, i) => (
                    <tr key={f.id} style={{ background: '#eaffea' }}>
                      <td>{i + 1}</td>
                      <td>{f.bookTitle}</td>
                      <td>{f.amount}</td>
                      <td>{f.reason}</td>
                      <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                    </tr>
                  ))}
                  {paidFines.length === 0 && <tr><td colSpan={5} className="text-center">No paid fines.</td></tr>}
                </tbody>
              </Table>
              <h5>Waived Fines</h5>
              <Table striped bordered hover>
                <thead>
                  <tr><th>#</th><th>Book</th><th>Amount</th><th>Reason</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {waivedFines.map((f, i) => (
                    <tr key={f.id} style={{ background: '#e0e0e0' }}>
                      <td>{i + 1}</td>
                      <td>{f.bookTitle}</td>
                      <td>{f.amount}</td>
                      <td>{f.reason}</td>
                      <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                    </tr>
                  ))}
                  {waivedFines.length === 0 && <tr><td colSpan={5} className="text-center">No waived fines.</td></tr>}
                </tbody>
              </Table>
            </>
          )}
          {/* Admin/librarian view: show all fines with actions, including waived */}
          {role !== "STUDENT" && (
            <Table striped bordered hover>
              <thead>
                <tr><th>#</th><th>User</th><th>Book</th><th>Amount</th><th>Reason</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredFines.map((f, i) => {
                  let status = f.waived ? "Waived" : (f.paid ? "Paid" : "Unpaid");
                  let rowStyle = f.waived ? { background: '#e0e0e0' } : (f.paid ? { background: '#eaffea' } : { background: '#ffeaea' });
                  return (
                    <tr key={f.id} style={rowStyle}>
                      <td>{i + 1}</td>
                      <td>{f.userName}</td>
                      <td>{f.bookTitle}</td>
                      <td>{f.amount}</td>
                      <td>{f.reason}</td>
                      <td>{status}</td>
                      <td>{f.dateApplied?.slice(0, 19).replace("T", " ")}</td>
                      <td>
                        <Button size="sm" variant="primary" className="me-2" onClick={() => handleEdit(f)} disabled={f.waived}>Edit</Button>
                        {!f.paid && !f.waived && (
                          <Button size="sm" variant="success" className="me-2" onClick={() => handleMarkPaid(f.id)}>Mark Paid</Button>
                        )}
                        {!f.waived && (
                          <Button size="sm" variant="warning" className="me-2" onClick={() => handleWaive(f.id)}>Waive</Button>
                        )}
                        <Button size="sm" variant="danger" onClick={() => handleDelete(f.id)}>Delete</Button>
                      </td>
                    </tr>
                  );
                })}
                {filteredFines.length === 0 && <tr><td colSpan={8} className="text-center">No fines found.</td></tr>}
              </tbody>
            </Table>
          )}
        </div>
      )}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Fine</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Amount</Form.Label>
            <div className="input-group">
              <span className="input-group-text">$</span>
              <Form.Control
                type="number"
                value={amount}
                min={0}
                onChange={e => setAmount(e.target.value)}
                disabled={selectedFine?.waived}
              />
            </div>
            <Form.Text className="text-muted">Enter the updated fine amount.</Form.Text>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Reason</Form.Label>
            <Form.Control
              type="text"
              value={selectedFine?.reason || ""}
              onChange={e => setSelectedFine({ ...selectedFine, reason: e.target.value })}
              disabled={selectedFine?.waived}
              aria-label="Fine reason"
              placeholder="e.g. Lost, Damaged, etc."
            />
            <Form.Text className="text-muted">Provide a reason for the fine (e.g. Lost, Damaged).</Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdate} disabled={selectedFine?.waived}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Fine to Lost Book</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <h5 className="fw-semibold">Fine Details</h5>
          </div>
          {role !== "STUDENT" && selectedUser && (
            <div className="mb-3 p-2 bg-light rounded">
              <strong>Student:</strong> {(() => {
                const u = users.find(u => u.id === selectedUser);
                return u ? `${u.name} (${u.email})` : selectedUser;
              })()}
            </div>
          )}
          {role !== "STUDENT" && !selectedUser && (
            <Alert variant="warning">Please select a student first.</Alert>
          )}
          <Form.Group className="mb-3">
            <Form.Label>Lost Book <span className="text-danger">*</span></Form.Label>
            <Form.Select
              value={selectedLostBook}
              onChange={e => setSelectedLostBook(e.target.value)}
              disabled={role !== "STUDENT" && !selectedUser}
              aria-label="Select lost book for fine"
              required
            >
              <option value="">Select a lost book...</option>
              {lostBooks.map(lb => (
                <option key={lb.id} value={lb.id}>
                  {lb.bookTitle} (User: {lb.userName}, Book ID: {lb.bookId})
                </option>
              ))}
            </Form.Select>
            {selectedLostBook && (() => {
              const lb = lostBooks.find(lb => String(lb.id) === String(selectedLostBook));
              return lb ? (
                <div className="mt-2 small text-secondary">
                  <div><strong>User:</strong> {lb.userName} (ID: {lb.userId})</div>
                  <div><strong>Book:</strong> {lb.bookTitle} (ID: {lb.bookId})</div>
                  <div><strong>Status:</strong> {lb.status}</div>
                </div>
              ) : null;
            })()}
            <Form.Text className="text-muted">Choose the lost book to assign a fine. Only lost books for the selected user are shown.</Form.Text>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Amount</Form.Label>
            <div className="input-group">
              <span className="input-group-text">$</span>
              <Form.Control
                type="number"
                value={newFineAmount}
                onChange={e => setNewFineAmount(e.target.value)}
                min={0}
                disabled={role !== "STUDENT" && !selectedUser}
                aria-label="Fine amount"
              />
            </div>
            <Form.Text className="text-muted">Enter the fine amount for the lost book.</Form.Text>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Reason</Form.Label>
            <Form.Control
              type="text"
              value={newFineReason}
              onChange={e => setNewFineReason(e.target.value)}
              disabled={role !== "STUDENT" && !selectedUser}
              aria-label="Fine reason"
              placeholder="e.g. Lost, Damaged, etc."
            />
            <Form.Text className="text-muted">Provide a reason for the fine (e.g. Lost, Damaged).</Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddFine} disabled={role !== "STUDENT" && !selectedUser}>
            Add Fine
          </Button>
        </Modal.Footer>
      </Modal>
        </div>
      </div>
    </div>
  );
}