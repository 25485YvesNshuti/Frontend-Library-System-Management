import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { Table, Button, Modal, Form, Spinner, Alert } from "react-bootstrap";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  role: "STUDENT",
  enabled: true,
};

export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all users
  const fetchUsers = () => {
    setLoading(true);
    api.get("/users")
      .then(res => setUsers(res.data))
      .catch(() => setError("Failed to fetch users."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Open modal to add user
  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  // Open modal to edit user
  const handleEdit = (user) => {
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      enabled: user.enabled,
    });
    setEditingId(user.id);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  // Delete user
  const handleDelete = (id) => {
    if (!window.confirm("Delete this user?")) return;
    api.delete(`/users/${id}`)
      .then(() => {
        setSuccess("User deleted!");
        fetchUsers();
      })
      .catch(() => setError("Delete failed!"));
  };

  // Submit add/edit user
  const handleSubmit = (e) => {
    e.preventDefault();
    const submit = editingId
      ? api.put(`/users/${editingId}`, form)
      : api.post("/users", { ...form, password: "password123" }); // Default password for new users

    submit
      .then(() => {
        setSuccess(editingId ? "User updated!" : "User created!");
        setShowModal(false);
        fetchUsers();
      })
      .catch(err => {
        setError(
          err.response?.data?.message ||
          (editingId ? "Update failed!" : "Creation failed!")
        );
      });
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>User Management</h2>
      <Button variant="primary" className="mb-3" onClick={handleAdd}>
        Add User
      </Button>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? (
        <Spinner animation="border" />
      ) : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Enabled</th>
              <th>Phone</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id}>
                <td>{i + 1}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.enabled ? "Yes" : "No"}</td>
                <td>{u.phone}</td>
                <td>{u.createdAt?.slice(0, 19).replace("T", " ")}</td>
                <td>
                  <Button
                    size="sm"
                    variant="warning"
                    className="me-2"
                    onClick={() => handleEdit(u)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(u.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "Edit User" : "Add User"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-2">
              <Form.Label>Name</Form.Label>
              <Form.Control
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Email</Form.Label>
              <Form.Control
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                disabled={!!editingId}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Role</Form.Label>
              <Form.Select
                name="role"
                value={form.role}
                onChange={handleChange}
                required
              >
                <option value="ADMIN">Admin</option>
                <option value="LIBRARIAN">Librarian</option>
                <option value="STUDENT">Student</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Check
                name="enabled"
                label="Enabled"
                checked={form.enabled}
                onChange={handleChange}
              />
            </Form.Group>
            {!editingId && (
              <Form.Text className="text-muted">
                Default password: <b>password123</b>
              </Form.Text>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingId ? "Update" : "Create"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}