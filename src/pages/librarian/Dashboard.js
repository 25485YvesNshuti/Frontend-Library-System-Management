

import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaBookOpen, FaMoneyBillWave, FaExclamationTriangle, FaClipboardList, FaCalendarAlt, FaBell, FaUserTie } from "react-icons/fa";
import api from "../../api/axios";

export default function LibrarianDashboard() {
  // Dashboard is now static or should fetch from a valid endpoint if needed
  const [stats] = useState({
    issuedBooks: 0,
    reservations: 0,
    renewals: 0,
    lostBooks: 0,
    fines: 0,
    notifications: 0,
    librarianName: ""
  });
  const loading = false;

  const actions = [
    { icon: <FaBookOpen className="me-2 text-primary" />, label: "Issued Books", link: "/librarian/issued-books", count: stats.issuedBooks },
    { icon: <FaClipboardList className="me-2 text-success" />, label: "Reservations", link: "/librarian/reservations", count: stats.reservations },
    { icon: <FaCalendarAlt className="me-2 text-warning" />, label: "Renewals", link: "/librarian/renewals", count: stats.renewals },
    { icon: <FaExclamationTriangle className="me-2 text-danger" />, label: "Lost Books", link: "/librarian/lost-books", count: stats.lostBooks },
    { icon: <FaMoneyBillWave className="me-2 text-info" />, label: "Fines", link: "/librarian/fines", count: stats.fines },
    { icon: <FaBell className="me-2 text-secondary" />, label: "Notifications", link: "/librarian/notifications", count: stats.notifications },
  ];

  if (loading) return <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light"><span>Loading...</span></div>;

  return (
    <div style={{ background: "#f8f9fa", minHeight: "100vh", paddingBottom: 40 }}>
      <Container className="pt-4">
        {/* Gradient header */}
        <Card className="mb-4 shadow-sm border-0" style={{ background: "linear-gradient(90deg, #43cea2 0%, #185a9d 100%)", color: "#fff" }}>
          <Card.Body>
            <Row className="align-items-center">
              <Col md={8}>
                <h2 className="fw-bold mb-2">Librarian Dashboard</h2>
                <p className="mb-0">Welcome, {stats.librarianName || "Librarian"}. Manage your library tasks efficiently.</p>
              </Col>
              <Col md={4} className="text-md-end mt-3 mt-md-0">
                <FaUserTie size={48} />
              </Col>
            </Row>
          </Card.Body>
        </Card>
        {/* Business summary stat cards */}
        <Row className="g-4 mb-4">
          <Col md={2}><Card className="shadow border-0 text-center bg-white text-dark"><Card.Body><FaBookOpen className="fs-2 mb-2 text-primary" /><div className="small">Issued Books</div><div className="fw-bold fs-4">{stats.issuedBooks}</div></Card.Body></Card></Col>
          <Col md={2}><Card className="shadow border-0 text-center bg-white text-dark"><Card.Body><FaClipboardList className="fs-2 mb-2 text-success" /><div className="small">Reservations</div><div className="fw-bold fs-4">{stats.reservations}</div></Card.Body></Card></Col>
          <Col md={2}><Card className="shadow border-0 text-center bg-white text-dark"><Card.Body><FaCalendarAlt className="fs-2 mb-2 text-warning" /><div className="small">Renewals</div><div className="fw-bold fs-4">{stats.renewals}</div></Card.Body></Card></Col>
          <Col md={2}><Card className="shadow border-0 text-center bg-white text-dark"><Card.Body><FaExclamationTriangle className="fs-2 mb-2 text-danger" /><div className="small">Lost Books</div><div className="fw-bold fs-4">{stats.lostBooks}</div></Card.Body></Card></Col>
          <Col md={2}><Card className="shadow border-0 text-center bg-white text-dark"><Card.Body><FaMoneyBillWave className="fs-2 mb-2 text-info" /><div className="small">Fines</div><div className="fw-bold fs-4">{stats.fines}</div></Card.Body></Card></Col>
          <Col md={2}><Card className="shadow border-0 text-center bg-white text-dark"><Card.Body><FaBell className="fs-2 mb-2 text-secondary" /><div className="small">Notifications</div><div className="fw-bold fs-4">{stats.notifications}</div></Card.Body></Card></Col>
        </Row>
        {/* Action cards */}
        <Row className="mb-4 g-3">
          <Col md={12}>
            <Card className="shadow-sm border-0">
              <Card.Header as="h5" style={{ background: "#fff", color: "#185a9d" }}><FaUserTie className="me-2 text-primary" />My Actions</Card.Header>
              <Card.Body>
                <Row className="g-3">
                  {actions.map((a, i) => (
                    <Col xs={6} md={2} key={i}>
                      <Link to={a.link} style={{ textDecoration: "none" }}>
                        <Card className="text-center shadow-sm h-100 border-0 hover-shadow" style={{ transition: "box-shadow .2s", background: "#f4f7fa" }}>
                          <Card.Body>
                            <div style={{ fontSize: 28 }}>{a.icon}</div>
                            <div className="fw-semibold mt-2" style={{ color: "#222" }}>{a.label}</div>
                            <div className="mt-1"><Badge bg="primary">{a.count}</Badge></div>
                          </Card.Body>
                        </Card>
                      </Link>
                    </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}