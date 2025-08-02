import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";
import Navbar from "../../components/Navbar";

export default function MyNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi.getMyNotificationsPaged(0, 50)
      .then(data => setNotifications(data.content || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading notifications...</div>;

  return (
    <>
      <Navbar />
      <div className="container mt-4">
        <h3>Notifications</h3>
        <ul className="list-group">
          {notifications.map(notif => (
            <li className="list-group-item" key={notif.id}>
              <strong>{notif.type}: </strong>
              {notif.message} <span className="text-muted">{new Date(notif.sentAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}