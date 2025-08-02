import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, ListGroup, Tabs, Tab, Table, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { getMyIssuedBooks, getMyFines } from "../../api/studentApi";
import { FaBookOpen, FaMoneyBillWave, FaExclamationTriangle, FaClipboardList, FaCalendarAlt, FaBell, FaUser } from "react-icons/fa";
export default function Dashboard() {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [unpaidFines, setUnpaidFines] = useState(0);

  useEffect(() => {
    async function fetchIssuedBooks() {
      try {
        const data = await getMyIssuedBooks(0, 10);
        setIssuedBooks(data.content || []);
      } catch (error) {
        setIssuedBooks([]);
      }
    }
    async function fetchUnpaidFines() {
      try {
        const data = await getMyFines(0, 50);
        const fines = data.content || [];
        const totalUnpaid = fines.filter(f => !f.paid).reduce((sum, f) => sum + (Number(f.amount) || 0), 0);
        setUnpaidFines(totalUnpaid);
      } catch {
        setUnpaidFines(0);
      }
    }
    fetchIssuedBooks();
    fetchUnpaidFines();
  }, []);

  const activity = [
    { icon: <FaBookOpen className="me-2 text-primary" />, label: "Issued Books", link: "/student/issued-books" },
    { icon: <FaMoneyBillWave className="me-2 text-danger" />, label: "Fines", link: "/student/fines" },
    { icon: <FaExclamationTriangle className="me-2 text-secondary" />, label: "Lost Books", link: "/student/lost-books" },
    { icon: <FaClipboardList className="me-2 text-success" />, label: "Reservations", link: "/student/reservations" },
    { icon: <FaCalendarAlt className="me-2 text-warning" />, label: "Renewals", link: "/student/renewals" },
    { icon: <FaBell className="me-2 text-info" />, label: "Notifications", link: "/student/notifications" },
  ];

  return (
    <>
      <Navbar />
      <div style={{ background: "#f8f9fa", minHeight: "100vh", paddingBottom: 40 }}>
        <Container className="pt-4">
          <Row className="mb-3">
            <Col md={4} sm={6} xs={12}>
              <Card className="shadow-sm border-0 mb-3">
                <Card.Body>
                  <div className="d-flex align-items-center">
                    <FaMoneyBillWave className="me-3 text-danger" size={32} />
                    <div>
                      <div className="fw-bold" style={{ fontSize: 18 }}>Fines Unpaid</div>
                      <div style={{ fontSize: 22, color: '#d7263d' }}>
                        {unpaidFines}
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          <Card className="mb-4 shadow-sm border-0" style={{ background: "linear-gradient(90deg, #a259d9 0%, #6a82fb 100%)", color: "#fff" }}>
            <Card.Body>
              <Row className="align-items-center">
                <Col md={8}>
                  <h2 className="fw-bold mb-2">Student Dashboard</h2>
                  <p className="mb-0">All your library activities at a glance.</p>
                </Col>
                <Col md={4} className="text-md-end mt-3 mt-md-0">
                  <FaUser size={48} />
                </Col>
              </Row>
            </Card.Body>
          </Card>
          <Row className="mb-4 g-3">
            <Col md={12}>
              <Card className="shadow-sm border-0">
                <Card.Header as="h5" style={{ background: "#fff", color: "#6a82fb" }}><FaUser className="me-2 text-primary" />My Activity</Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    {activity.map((a, i) => (
                      <Col xs={6} md={2} key={i}>
                        <Link to={a.link} style={{ textDecoration: "none" }}>
                          <Card className="text-center shadow-sm h-100 border-0 hover-shadow" style={{ transition: "box-shadow .2s", background: "#f4f7fa" }}>
                            <Card.Body>
                              <div style={{ fontSize: 28 }}>{a.icon}</div>
                              <div className="fw-semibold mt-2" style={{ color: "#222" }}>{a.label}</div>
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
          <Row>
            <Col md={12}>
              <Card className="mb-4 shadow-sm">
                <Card.Header as="h5"><FaBookOpen className="me-2 text-primary" />My Issued Books</Card.Header>
                <Card.Body>
                  <Table striped bordered hover responsive className="align-middle">
                    <thead style={{ background: "#6a82fb", color: "#fff" }}>
                      <tr>
                        <th>#</th>
                        <th>Book</th>
                        <th>Issued</th>
                        <th>Due</th>
                        <th>Status</th>
                        <th>Returned</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issuedBooks.map((book, idx) => (
                        <tr key={book.id}>
                          <td>{idx + 1}</td>
                          <td>{book.bookTitle}</td>
                          <td>{book.issuedAt ? book.issuedAt.slice(0,19).replace('T',' ') : ''}</td>
                          <td>{book.dueDate ? book.dueDate.slice(0,19).replace('T',' ') : ''}</td>
                          <td>
                            <Badge bg={book.status === "RETURNED" ? "success" : "warning"}>
                              {book.status}
                            </Badge>
                          </td>
                          <td>{book.returnedAt ? book.returnedAt.slice(0,19).replace('T',' ') : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
}