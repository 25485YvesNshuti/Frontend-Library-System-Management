import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import studentApi, { NotificationType, NotificationChannel } from "../../api/studentApi";
import { Table, Spinner, Alert, Button, Modal, Form } from "react-bootstrap";

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ userId: "", type: NotificationType.DUE_DATE_REMINDER, message: "", channel: NotificationChannel.EMAIL });
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");

  const fetchNotifications = () => {
    setLoading(true);
    studentApi.getMyNotifications()
      .then(setNotifications)
      .catch(() => setError("Failed to fetch notifications."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSend = async e => {
    e.preventDefault();
    setSending(true);
    setSuccess("");
    setError("");
    try {
      await studentApi.createNotification({
        userId: Number(form.userId),
        type: form.type,
        message: form.message,
        channel: form.channel
      });
      setSuccess("Notification sent!");
      setShowModal(false);
      setForm({ userId: "", type: "INFO", message: "", channel: "EMAIL" });
      fetchNotifications(); // Refresh table
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  };

  return (
    <div className="container mt-4">
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </Button>
      <h2>Notifications</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <Button className="mb-3" onClick={() => setShowModal(true)}>Send Notification</Button>
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr><th>#</th><th>User</th><th>Type</th><th>Message</th><th>Sent</th><th>Channel</th></tr>
          </thead>
          <tbody>
            {notifications.map((n, i) => (
              <tr key={n.id}>
                <td>{i + 1}</td>
                <td>{n.userName}</td>
                <td>{n.type}</td>
                <td>{n.message}</td>
                <td>{n.sentAt?.slice(0, 19).replace("T", " ")}</td>
                <td>{n.channel}</td>
              </tr>
            ))}
            {notifications.length === 0 && <tr><td colSpan={6} className="text-center">No notifications.</td></tr>}
          </tbody>
        </Table>
      )}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton><Modal.Title>Send Notification</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSend}>
            <Form.Group className="mb-3">
              <Form.Label>User ID</Form.Label>
              <Form.Control type="number" name="userId" value={form.userId} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select name="type" value={form.type} onChange={handleChange}>
                {Object.entries(NotificationType).map(([key, value]) => (
                  <option key={key} value={value}>{value.replace(/_/g, " ")}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Message</Form.Label>
              <Form.Control type="text" name="message" value={form.message} onChange={handleChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Channel</Form.Label>
              <Form.Select name="channel" value={form.channel} onChange={handleChange}>
                <option value="EMAIL">EMAIL</option>
                <option value="SMS">SMS</option>
              </Form.Select>
            </Form.Group>
            <Button type="submit" disabled={sending}>
              {sending ? <Spinner size="sm" animation="border" /> : "Send Notification"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
}