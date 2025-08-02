import React from "react";

export default function About() {
  return (
    <div style={{ minHeight: "100vh", background: "#e3f0ff" }}>
      <div className="container py-5">
        <h1 className="mb-4 fw-bold text-primary">About Our Library Management System</h1>
        <p style={{ fontSize: 18 }}>
          Our Library Management System is designed to simplify and modernize the way libraries operate. We help schools, universities, and institutions manage their collections, users, reservations, fines, and notifications with ease. Our platform empowers librarians, students, and administrators to collaborate efficiently and enjoy a seamless library experience.
        </p>
        <ul style={{ fontSize: 17, marginTop: 24 }}>
          <li>Easy book search, reservation, and management</li>
          <li>Automated fine and lost book tracking</li>
          <li>Role-based dashboards for all users</li>
          <li>Instant notifications and reminders</li>
          <li>Modern, responsive, and secure design</li>
        </ul>
      </div>
    </div>
  );
}
