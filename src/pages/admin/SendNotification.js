import React, { useState } from "react";
import studentApi from "../../api/studentApi";
import { Form, Button, Alert, Spinner } from "react-bootstrap";

export default function SendNotification() {
  const [form, setForm] = useState({
    userId: "",
    type: "INFO",
    message: "",
    channel: "EMAIL"
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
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
      setForm({ userId: "", type: "INFO", message: "", channel: "EMAIL" });
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="container mt-4">
      <h2>Send Notification</h2>
      {success && <Alert variant="success">{success}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>User ID</Form.Label>
          <Form.Control
            type="number"
            name="userId"
            value={form.userId}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Type</Form.Label>
          <Form.Select name="type" value={form.type} onChange={handleChange}>
            <option value="INFO">INFO</option>
            <option value="ALERT">ALERT</option>
            <option value="REMINDER">REMINDER</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Message</Form.Label>
          <Form.Control
            type="text"
            name="message"
            value={form.message}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Channel</Form.Label>
          <Form.Select name="channel" value={form.channel} onChange={handleChange}>
            <option value="EMAIL">EMAIL</option>
            <option value="SMS">SMS</option>
          </Form.Select>
        </Form.Group>
        <Button type="submit" disabled={loading}>
          {loading ? <Spinner size="sm" animation="border" /> : "Send Notification"}
        </Button>
      </Form>
    </div>
  );
}
