import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { Form, Button, Alert } from "react-bootstrap";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = async e => {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      await api.post("/auth/forgot-password", { email });
      setMsg("Password reset link sent to your email (check spam too).");
    } catch {
      setErr("Failed to send reset link.");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 400 }}>
      <h2>Forgot Password</h2>
      {msg && <Alert variant="success">{msg}</Alert>}
      {err && <Alert variant="danger">{err}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            required />
        </Form.Group>
        <Button type="submit" variant="primary" className="w-100">Send Reset Link</Button>
      </Form>
      <div className="mt-3">
        <Link to="/login">Back to Login</Link>
      </div>
    </div>
  );
}