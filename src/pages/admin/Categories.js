import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { Table, Button, Modal, Form, Spinner, Alert } from "react-bootstrap";

const initialForm = { name: "" };

export default function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCategories = () => {
    setLoading(true);
    api.get("/categories")
      .then(res => setCategories(res.data))
      .catch(() => setError("Failed to fetch categories."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const handleEdit = cat => {
    setForm({ name: cat.name });
    setEditingId(cat.id);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = id => {
    if (!window.confirm("Delete this category?")) return;
    api.delete(`/categories/${id}`)
      .then(() => { setSuccess("Deleted!"); fetchCategories(); })
      .catch(() => setError("Delete failed!"));
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!form.name) { setError("Name required."); return; }
    const submit = editingId
      ? api.put(`/categories/${editingId}`, form)
      : api.post("/categories", form);
    submit
      .then(() => { setSuccess(editingId ? "Updated!" : "Created!"); setShowModal(false); fetchCategories(); })
      .catch(err => setError(err.response?.data?.message || "Failed!"));
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Category Management</h2>
      <Button variant="primary" className="mb-3" onClick={handleAdd}>Add Category</Button>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr><th>#</th><th>Name</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {categories.map((cat, i) => (
              <tr key={cat.id}>
                <td>{i + 1}</td>
                <td>{cat.name}</td>
                <td>
                  <Button size="sm" variant="warning" className="me-2" onClick={() => handleEdit(cat)}>Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(cat.id)}>Delete</Button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && <tr><td colSpan={3} className="text-center">No categories.</td></tr>}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "Edit" : "Add"} Category</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-2">
              <Form.Label>Name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={handleChange} required />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingId ? "Update" : "Create"}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}