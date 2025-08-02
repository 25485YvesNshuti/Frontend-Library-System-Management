import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Table, Spinner, Alert } from "react-bootstrap";

export default function LibrarianNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = () => {
    setLoading(true);
    api.get("/notifications/paged")
      .then(res => setNotifications(res.data.content || []))
      .catch(() => setError("Failed to fetch notifications."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  return (
    <div className="container mt-4">
      <h2>Notifications</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Spinner animation="border" /> : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>#</th><th>User</th><th>Type</th><th>Message</th>
              <th>Sent</th><th>Channel</th>
            </tr>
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
    </div>
  );
}