import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { Table, Button, Modal, Form, Spinner, Alert } from "react-bootstrap";

const initialForm = {
  title: "",
  author: "",
  categoryId: "",
  totalCopies: 1,
};

export default function Books() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch books and categories
  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get("/books"),
      api.get("/categories"),
    ])
      .then(([booksRes, catRes]) => {
        setBooks(booksRes.data);
        setCategories(catRes.data);
      })
      .catch(() => setError("Failed to fetch books or categories."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({
      ...f,
      [name]: value,
    }));
  };

  // Open modal to add book
  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  // Open modal to edit book
  const handleEdit = (book) => {
    setForm({
      title: book.title,
      author: book.author,
      categoryId: book.categoryId,
      totalCopies: book.totalCopies,
    });
    setEditingId(book.id);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  // Delete book
  const handleDelete = (id) => {
    if (!window.confirm("Delete this book?")) return;
    api.delete(`/books/${id}`)
      .then(() => {
        setSuccess("Book deleted!");
        fetchData();
      })
      .catch(() => setError("Delete failed!"));
  };

  // Submit add/edit book
  const handleSubmit = (e) => {
    e.preventDefault();
    // Validation
    if (!form.title || !form.author || !form.categoryId) {
      setError("Title, Author, and Category are required.");
      return;
    }
    const payload = {
      ...form,
      totalCopies: Number(form.totalCopies),
    };
    const submit = editingId
      ? api.put(`/books/${editingId}`, payload)
      : api.post("/books", payload);

    submit
      .then(() => {
        setSuccess(editingId ? "Book updated!" : "Book created!");
        setShowModal(false);
        fetchData();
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
      <h2>Books Management</h2>
      <Button variant="primary" className="mb-3" onClick={handleAdd}>
        Add Book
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
              <th>Title</th>
              <th>Author</th>
              <th>Category</th>
              <th>Total</th>
              <th>Available</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b, i) => (
              <tr key={b.id}>
                <td>{i + 1}</td>
                <td>{b.title}</td>
                <td>{b.author}</td>
                <td>{b.categoryName}</td>
                <td>{b.totalCopies}</td>
                <td>{b.availableCopies}</td>
                <td>{b.createdAt?.slice(0, 19).replace("T", " ")}</td>
                <td>
                  <Button
                    size="sm"
                    variant="warning"
                    className="me-2"
                    onClick={() => handleEdit(b)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(b.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center">
                  No books found.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{editingId ? "Edit Book" : "Add Book"}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-2">
              <Form.Label>Title</Form.Label>
              <Form.Control
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Author</Form.Label>
              <Form.Control
                name="author"
                value={form.author}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Category</Form.Label>
              <Form.Select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">-- Select --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Total Copies</Form.Label>
              <Form.Control
                name="totalCopies"
                type="number"
                min={1}
                value={form.totalCopies}
                onChange={handleChange}
                required
              />
            </Form.Group>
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