import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import * as XLSX from "xlsx";
import { Card, Row, Col, Spinner, ListGroup, Container, Badge, Navbar } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaUserShield, FaBookOpen, FaMoneyBillWave, FaExclamationTriangle, FaClipboardList, FaCalendarAlt, FaBell, FaUser, FaUsers, FaBook, FaTags, FaUserTie } from "react-icons/fa";
import DashboardPieChart from "../../components/DashboardPieChart";
import ErrorBoundary from "../../components/ErrorBoundary";
import DashboardUserBarChart from "../../components/DashboardUserBarChart";

const sidebarLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
  { to: "/admin/users", label: "Users", icon: "bi-people" },
  { to: "/admin/books", label: "Books", icon: "bi-book" },
  { to: "/admin/categories", label: "Categories", icon: "bi-tags" },
  { to: "/admin/issued-books", label: "Issued Books", icon: "bi-journal-check" },
  { to: "/admin/renewals", label: "Renewals", icon: "bi-arrow-repeat" },
  { to: "/admin/reservations", label: "Reservations", icon: "bi-bookmark-check" },
  { to: "/admin/lost-books", label: "Lost Books", icon: "bi-exclamation-triangle" },
  { to: "/admin/fines", label: "Fines", icon: "bi-cash-coin" },
  { to: "/admin/notifications", label: "Notifications", icon: "bi-bell" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/dashboard")
      .then(res => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="d-flex justify-content-center align-items-center min-vh-100 bg-dark"><Spinner animation="border" variant="light" /></div>;

  // Pie chart data example
  const pieLabels = ["Available", "Issued", "Overdue"];
  const pieData = [stats.booksAvailable, stats.booksIssued, stats.booksOverdue];
  const pieColors = ["#4f8cff", "#a259d9", "#ff5c5c"];

  // Admin actions for dashboard cards
  const actions = [
    { icon: <FaUsers className="me-2 text-primary" />, label: "Users", link: "/admin/users", count: stats.totalUsers },
    { icon: <FaUser className="me-2 text-success" />, label: "Admins", link: "#", count: stats.totalAdmins },
    { icon: <FaUserTie className="me-2 text-warning" />, label: "Librarians", link: "#", count: stats.totalLibrarians },
    { icon: <FaUser className="me-2 text-info" />, label: "Students", link: "#", count: stats.totalStudents },
    { icon: <FaBook className="me-2 text-secondary" />, label: "Books", link: "/admin/books", count: stats.totalBooks },
    { icon: <FaClipboardList className="me-2 text-primary" />, label: "Issued Books", link: "/admin/issued-books", count: stats.booksIssued },
    { icon: <FaCalendarAlt className="me-2 text-warning" />, label: "Renewals", link: "/admin/renewals", count: stats.booksRenewed || 0 },
    { icon: <FaBookOpen className="me-2 text-success" />, label: "Reservations", link: "/admin/reservations", count: stats.booksReserved || 0 },
    { icon: <FaExclamationTriangle className="me-2 text-danger" />, label: "Lost Books", link: "/admin/lost-books", count: stats.lostBooksPending },
    { icon: <FaMoneyBillWave className="me-2 text-info" />, label: "Fines", link: "/admin/fines", count: stats.totalFinesUnpaid },
    { icon: <FaBell className="me-2 text-secondary" />, label: "Notifications", link: "/admin/notifications", count: stats.notificationsSent },
  ];

  // Excel export for Top Borrowers
  const exportTopBorrowersExcel = () => {
    if (!stats?.topBorrowers?.length) return;
    const data = stats.topBorrowers.map((user, idx) => ({
      '#': idx + 1,
      'Name': user.name && user.name.trim() ? user.name : 'Unknown',
      'Borrows': user.borrowCount
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Top Borrowers");
    XLSX.writeFile(wb, "top_borrowers.xlsx");
  };

  // Excel export for Top Borrowed Books
  const exportTopBooksExcel = () => {
    if (!stats?.topBooks?.length) return;
    const data = stats.topBooks.map((book, idx) => ({
      '#': idx + 1,
      'Title': book.title,
      'Borrows': book.borrowCount
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Top Borrowed Books");
    XLSX.writeFile(wb, "top_borrowed_books.xlsx");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fa" }}>
      {/* Navbar with icon */}
      <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow">
        <Container>
          <Navbar.Brand as={Link} to="/admin/dashboard" className="fw-bold d-flex align-items-center">
            <FaUserShield className="me-2" size={28} /> Library Admin
          </Navbar.Brand>
        </Container>
      </Navbar>
      <div className="d-flex flex-column flex-md-row">
        {/* Sidebar */}
        <aside style={{ minWidth: 220, background: "#232733", minHeight: "100vh" }} className="p-3">
          <div className="d-flex align-items-center mb-4">
            <FaUserShield className="fs-3 text-light me-2" />
            <span className="fw-bold fs-5 text-light">Library Admin</span>
          </div>
          <ListGroup variant="flush">
            {sidebarLinks.map(link => {
              const isActive = window.location.pathname === link.to;
              return (
                <ListGroup.Item key={link.to} className={`px-0 border-0 bg-transparent${isActive ? ' bg-primary bg-opacity-10' : ''}`}> 
                  <Link to={link.to} 
                    className={`d-flex align-items-center text-decoration-none py-2 ps-2 rounded ${isActive ? 'text-primary fw-bold' : 'text-light'}`}
                    style={isActive ? { background: 'rgba(13,110,253,0.08)' } : {}}
                    title={link.label}
                  >
                    <i className={`bi ${link.icon} me-2`} title={link.label}></i> {link.label}
                  </Link>
                </ListGroup.Item>
              );
            })}
          </ListGroup>
        </aside>
        {/* Main content */}
        <main className="flex-grow-1 p-4">
          {/* Gradient header */}
          <Card className="mb-4 shadow-sm border-0" style={{ background: "linear-gradient(90deg, #a259d9 0%, #6a82fb 100%)", color: "#fff" }}>
            <Card.Body>
              <Row className="align-items-center">
                <Col md={8}>
                  <h2 className="fw-bold mb-2">Admin Dashboard</h2>
                  <p className="mb-0">All library management stats and actions at a glance.</p>
                </Col>
                <Col md={4} className="text-md-end mt-3 mt-md-0">
                  <FaUserShield size={48} />
                </Col>
              </Row>
            </Card.Body>
          </Card>
          {/* Summary stat cards */}
          <Row className="g-4 mb-4">
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-people fs-2 mb-2 text-primary"></i><div className="small">Total Users</div><div className="fw-bold fs-4">{stats.totalUsers}</div></Card.Body></Card></Col>
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-person-badge fs-2 mb-2 text-primary"></i><div className="small">Admins</div><div className="fw-bold fs-4">{stats.totalAdmins}</div></Card.Body></Card></Col>
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-person-workspace fs-2 mb-2 text-primary"></i><div className="small">Librarians</div><div className="fw-bold fs-4">{stats.totalLibrarians}</div></Card.Body></Card></Col>
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-person-lines-fill fs-2 mb-2 text-primary"></i><div className="small">Students</div><div className="fw-bold fs-4">{stats.totalStudents}</div></Card.Body></Card></Col>
          </Row>
          <Row className="g-4 mb-4">
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-book fs-2 mb-2 text-success"></i><div className="small">Total Books</div><div className="fw-bold fs-4">{stats.totalBooks}</div></Card.Body></Card></Col>
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-bookmark-check fs-2 mb-2 text-success"></i><div className="small d-flex align-items-center justify-content-center">Available <span title="Sum of all available copies across all books" style={{cursor:'pointer'}} className="ms-1"><i className="bi bi-info-circle text-info"></i></span></div><div className="fw-bold fs-4">{stats.booksAvailable}</div></Card.Body></Card></Col>
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-journal-check fs-2 mb-2 text-success"></i><div className="small">Issued</div><div className="fw-bold fs-4">{stats.booksIssued}</div></Card.Body></Card></Col>
            <Col md={3}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-exclamation-circle fs-2 mb-2 text-danger"></i><div className="small">Overdue</div><div className="fw-bold fs-4">{stats.booksOverdue}</div></Card.Body></Card></Col>
          </Row>
          <Row className="g-4 mb-4">
            <Col md={4}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-cash-coin fs-2 mb-2 text-warning"></i><div className="small">Fines Collected</div><div className="fw-bold fs-4">{Number(stats.totalFinesCollected).toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</div></Card.Body></Card></Col>
            <Col md={4}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-cash-stack fs-2 mb-2 text-warning"></i><div className="small">Fines Unpaid</div><div className="fw-bold fs-4">{Number(stats.totalFinesUnpaid).toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</div></Card.Body></Card></Col>
            <Col md={4}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-bell fs-2 mb-2 text-info"></i><div className="small">Notifications</div><div className="fw-bold fs-4">{stats.notificationsSent}</div></Card.Body></Card></Col>
          </Row>
          <Row className="g-4 mb-4">
            <Col md={4}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-exclamation-triangle fs-2 mb-2 text-danger"></i><div className="small">Lost Books Pending</div><div className="fw-bold fs-4">{stats.lostBooksPending}</div></Card.Body></Card></Col>
            <Col md={4}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-check-circle fs-2 mb-2 text-success"></i><div className="small">Lost Books Paid</div><div className="fw-bold fs-4">{stats.lostBooksPaid}</div></Card.Body></Card></Col>
            <Col md={4}><Card className="shadow border-0 text-center bg-dark text-light"><Card.Body><i className="bi bi-x-circle fs-2 mb-2 text-secondary"></i><div className="small">Lost Books Waived</div><div className="fw-bold fs-4">{stats.lostBooksWaived}</div></Card.Body></Card></Col>
          </Row>
          {/* Action cards */}
          <Row className="mb-4 g-3">
            <Col md={12}>
              <Card className="shadow-sm border-0">
                <Card.Header as="h5" style={{ background: "#fff", color: "#6a82fb" }}><FaUserShield className="me-2 text-primary" />Admin Actions</Card.Header>
                <Card.Body>
                  <Row className="g-3">
                    {actions.map((a, i) => (
                      <Col xs={6} md={3} key={i}>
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
          {/* Analytics section: Pie chart and bar chart */}
          <Row className="g-4 mb-4">
            <Col md={4}>
              <ErrorBoundary>
                <DashboardPieChart title="Book Status" labels={pieLabels} data={pieData} colors={pieColors} />
              </ErrorBoundary>
            </Col>
            <Col md={8}>
              <ErrorBoundary>
                <DashboardUserBarChart stats={stats} />
              </ErrorBoundary>
            </Col>
          </Row>

          {/* Top Borrowed Books and Top Borrowers */}
          <Row className="g-4 mb-4">
            <Col md={6}>
              <Card className="shadow border-0 h-100">
                <Card.Header as="h5" className="bg-primary text-light d-flex justify-content-between align-items-center">
                  <span>Top Borrowed Books (30 days)</span>
                  <button className="btn btn-sm btn-light" onClick={exportTopBooksExcel} disabled={!stats?.topBooks?.length} title="Export to Excel">
                    <i className="bi bi-file-earmark-excel text-success me-1"></i> Export
                  </button>
                </Card.Header>
                <Card.Body>
                  {stats.topBooks && stats.topBooks.length > 0 ? (
                    <table className="table table-dark table-striped table-sm mb-0">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Title</th>
                          <th>Borrows</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.topBooks.map((book, idx) => (
                          <tr key={book.bookId}>
                            <td>{idx + 1}</td>
                            <td>{book.title}</td>
                            <td>{book.borrowCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-muted">No data</div>
                  )}
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card className="shadow border-0 h-100">
                <Card.Header as="h5" className="bg-primary text-light d-flex justify-content-between align-items-center">
                  <span>Top Borrowers (30 days)</span>
                  <button className="btn btn-sm btn-light" onClick={exportTopBorrowersExcel} disabled={!stats?.topBorrowers?.length} title="Export to Excel">
                    <i className="bi bi-file-earmark-excel text-success me-1"></i> Export
                  </button>
                </Card.Header>
                <Card.Body>
                  {stats.topBorrowers && stats.topBorrowers.length > 0 ? (
                    <table className="table table-dark table-striped table-sm mb-0">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Name</th>
                          <th>Borrows</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.topBorrowers.map((user, idx) => (
                          <tr key={user.userId}>
                            <td>{idx + 1}</td>
                            <td>{user.name && user.name.trim() ? user.name : 'Unknown'}</td>
                            <td>{user.borrowCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-muted">No data</div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Recent Activity (if available) */}
          {stats.recentActivity && stats.recentActivity.length > 0 && (
            <Row className="g-4 mb-4">
              <Col md={12}>
                <Card className="shadow border-0">
                  <Card.Header as="h5" className="bg-info text-light">Recent Activity (7 days)</Card.Header>
                  <Card.Body>
                    <table className="table table-dark table-striped table-sm mb-0">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>User</th>
                          <th>Action</th>
                          <th>Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentActivity.map((a, idx) => (
                          <tr key={idx}>
                            <td>{a.date}</td>
                            <td>{a.userName}</td>
                            <td>{a.action}</td>
                            <td>{a.details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </main>
      </div>
    </div>
  );
}