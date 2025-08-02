import React from "react";
import { Button, Card, Row, Col, Form, InputGroup, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
const bannerImg = "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=1500&q=80";

// Feature highlights
const featureCards = [
  {
    icon: "💻",
    title: "Digital Collection",
    desc: "Access e-books, journals, and multimedia resources anytime."
  },
  {
    icon: "🎧",
    title: "Audiobooks & Accessibility",
    desc: "Enjoy audiobooks and tools for all learning needs."
  },
  {
    icon: "📅",
    title: "Library Events",
    desc: "Join workshops, author talks, and community programs."
  },
  {
    icon: "👨‍🏫",
    title: "Research Support",
    desc: "Get help from librarians and access study guides."
  }
];

// User actions
const userActions = [
  { icon: "📕", label: "Borrow Books", desc: "Browse and borrow items" },
  { icon: "🏛️", label: "Reserve Study Room", desc: "Plan your research time" },
  { icon: "📄", label: "Access E-Journals", desc: "Academic databases" },
  { icon: "💬", label: "Get Help", desc: "Chat or FAQs" }
];

// News & Events
const newsEvents = [
  {
    date: "Aug 12",
    title: "Author Talk: How AI is Changing Literature",
    summary: "Join us for a discussion with leading authors on the impact of AI in modern writing.",
    img: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=400&q=80"
  },
  {
    date: "Aug 20",
    title: "Digital Library Orientation",
    summary: "Learn how to access and use our digital resources effectively.",
    img: "https://images.unsplash.com/photo-1503676382389-4809596d5290?auto=format&fit=crop&w=400&q=80"
  }
];

// Navbar links with tooltips
const navLinks = [
  { label: "Home", path: "/", tip: "Go to the homepage" },
  { label: "Catalog", path: "/catalog", tip: "Browse, filter, and locate books/resources" },
  { label: "Digital Library", path: "/digital-library", tip: "Access online databases, e-books, journals" },
  { label: "Events", path: "/events", tip: "See upcoming library events and programs" },
  { label: "My Account", path: "/account", tip: "View and manage your library account" },
  { label: "Support", path: "/support", tip: "Help center and FAQs" },
  { label: "About", path: "/about", tip: "Learn about our mission and team" }
];

export default function LandingBanner() {
  const navigate = useNavigate();

  // If a route/page is not implemented, show an alert
  const handleNav = (path) => {
    // You can check if the route exists, or just navigate for now
    navigate(path);
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundImage: `url(${bannerImg})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      display: "flex",
      flexDirection: "column"
    }}>
      {/* Navigation Bar */}
      <header style={{
        background: "rgba(255,255,255,0.98)",
        borderBottom: "1px solid #eee",
        position: "sticky",
        top: 0,
        zIndex: 10
      }}>
        <div className="container d-flex align-items-center justify-content-between py-2">
          <div className="d-flex align-items-center">
            <span style={{ fontSize: 32, marginRight: 12 }}>📚</span>
            <span className="fw-bold" style={{ fontSize: 22, color: "#6c3fc5" }}>Library LMS</span>
          </div>
          <nav className="d-none d-md-flex align-items-center">
            {navLinks.map(link => (
              <OverlayTrigger
                key={link.label}
                placement="bottom"
                overlay={<Tooltip>{link.tip}</Tooltip>}
              >
                <Button
                  variant="link"
                  className="fw-bold text-dark me-2"
                  style={{ textDecoration: "none" }}
                  onClick={() => handleNav(link.path)}
                >
                  {link.label}
                </Button>
              </OverlayTrigger>
            ))}
          </nav>
          <div>
            <Button variant="outline-dark" className="me-2 px-4" onClick={() => navigate("/login")}>Login</Button>
            <Button variant="primary" className="px-4" style={{ background: "#a259d9", border: "none" }} onClick={() => navigate("/register")}>Join the Library</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container py-5" style={{ flex: 1 }}>
        <Row className="align-items-center">
          <Col md={7} className="mb-4 mb-md-0">
            <div style={{
              background: "rgba(255,255,255,0.96)",
              borderRadius: 18,
              padding: "48px 36px",
              boxShadow: "0 8px 32px #0001"
            }}>
              <h1 className="fw-bold mb-3" style={{ fontSize: 48, color: "#3d246c" }}>
                Unlock a World of Knowledge
              </h1>
              <p className="mb-4" style={{ fontSize: 20, color: "#444" }}>
                Access books, journals, and learning tools in one place.
              </p>
              <InputGroup className="mb-4" style={{ maxWidth: 420 }}>
                <Form.Control
                  placeholder="Search books, authors, or topics..."
                  aria-label="Search"
                  style={{ borderRadius: "2rem 0 0 2rem", fontSize: 18 }}
                />
                <Button
                  variant="primary"
                  style={{ borderRadius: "0 2rem 2rem 0", background: "#a259d9", border: "none", fontWeight: 600 }}
                  onClick={() => navigate("/catalog")}
                >
                  Browse Catalog
                </Button>
              </InputGroup>
              <div>
                <Button
                  variant="outline-dark"
                  className="me-3 px-4"
                  onClick={() => navigate("/register")}
                >
                  Join the Library
                </Button>
                <Button
                  variant="link"
                  className="px-4"
                  style={{ color: "#a259d9", fontWeight: 600 }}
                  onClick={() => navigate("/about")}
                >
                  Learn More
                </Button>
              </div>
            </div>
          </Col>
          <Col md={5}>
            {/* Feature Highlights */}
            <Row>
              {featureCards.map((card, idx) => (
                <Col xs={12} sm={6} key={idx} className="mb-4">
                  <Card style={{ border: "none", borderRadius: 16, boxShadow: "0 2px 12px #0001", minHeight: 160 }}>
                    <Card.Body className="d-flex flex-column align-items-center text-center">
                      <span style={{ fontSize: 36, marginBottom: 8 }}>{card.icon}</span>
                      <Card.Title style={{ fontWeight: 700, fontSize: 18 }}>{card.title}</Card.Title>
                      <Card.Text style={{ color: "#555", fontSize: 15 }}>{card.desc}</Card.Text>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>

        {/* Featured Resources Carousel (static for now) */}
        <div className="my-5">
          <h3 className="fw-bold mb-4" style={{ color: "#3d246c" }}>Featured Resources</h3>
          <Row>
            <Col md={4}>
              <Card className="mb-3" style={{ borderRadius: 14 }}>
                <Card.Img variant="top" src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80" style={{ height: 160, objectFit: "cover" }} />
                <Card.Body>
                  <Card.Title>New Arrivals</Card.Title>
                  <Card.Text>Explore the latest books and resources added to our collection.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="mb-3" style={{ borderRadius: 14 }}>
                <Card.Img variant="top" src="https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=400&q=80" style={{ height: 160, objectFit: "cover" }} />
                <Card.Body>
                  <Card.Title>Top Rated</Card.Title>
                  <Card.Text>See what other readers are loving and recommending.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="mb-3" style={{ borderRadius: 14 }}>
                <Card.Img variant="top" src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80" style={{ height: 160, objectFit: "cover" }} />
                <Card.Body>
                  <Card.Title>Staff Picks</Card.Title>
                  <Card.Text>Discover handpicked favorites from our librarians.</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </div>

        {/* User Actions Grid */}
        <div className="my-5">
          <h3 className="fw-bold mb-4" style={{ color: "#3d246c" }}>Quick Actions</h3>
          <Row>
            {userActions.map((action, idx) => (
              <Col xs={6} md={3} key={idx} className="mb-3">
                <Card style={{ border: "none", borderRadius: 14, boxShadow: "0 2px 12px #0001", minHeight: 120 }}>
                  <Card.Body className="d-flex flex-column align-items-center text-center">
                    <span style={{ fontSize: 32, marginBottom: 8 }}>{action.icon}</span>
                    <div style={{ fontWeight: 600 }}>{action.label}</div>
                    <div style={{ color: "#666", fontSize: 14 }}>{action.desc}</div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        {/* News & Events Section */}
        <div className="my-5">
          <h3 className="fw-bold mb-4" style={{ color: "#3d246c" }}>News & Events</h3>
          <Row>
            {newsEvents.map((event, idx) => (
              <Col md={6} key={idx} className="mb-3">
                <Card style={{ borderRadius: 14, minHeight: 180 }}>
                  <Row className="g-0">
                    <Col xs={4}>
                      <Card.Img src={event.img} style={{ height: "100%", objectFit: "cover", borderRadius: "14px 0 0 14px" }} />
                    </Col>
                    <Col xs={8}>
                      <Card.Body>
                        <div style={{ fontWeight: 700, color: "#a259d9" }}>{event.date}</div>
                        <Card.Title style={{ fontSize: 18 }}>{event.title}</Card.Title>
                        <Card.Text style={{ color: "#555", fontSize: 15 }}>{event.summary}</Card.Text>
                      </Card.Body>
                    </Col>
                  </Row>
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        {/* Testimonials (optional, static example) */}
        <div className="my-5">
          <h3 className="fw-bold mb-4" style={{ color: "#3d246c" }}>What Our Users Say</h3>
          <Row>
            <Col md={4}>
              <Card style={{ borderRadius: 14, minHeight: 120 }}>
                <Card.Body>
                  <blockquote className="blockquote mb-0">
                    <p>“The digital library is a game changer for my research!”</p>
                    <footer className="blockquote-footer">Amina, Student</footer>
                  </blockquote>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card style={{ borderRadius: 14, minHeight: 120 }}>
                <Card.Body>
                  <blockquote className="blockquote mb-0">
                    <p>“I love the events and workshops—so helpful and fun.”</p>
                    <footer className="blockquote-footer">James, Teacher</footer>
                  </blockquote>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card style={{ borderRadius: 14, minHeight: 120 }}>
                <Card.Body>
                  <blockquote className="blockquote mb-0">
                    <p>“Easy to borrow and return books. Great support team!”</p>
                    <footer className="blockquote-footer">Fatima, Parent</footer>
                  </blockquote>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        background: "rgba(255,255,255,0.97)",
        borderTop: "1px solid #eee",
        padding: "32px 0 16px 0",
        textAlign: "center",
        marginTop: "auto"
      }}>
        <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between">
          <div style={{ fontWeight: 500, color: "#444" }}>
            <div>Library Management System</div>
            <div>87 KG Library , Kigali, Rwanda</div>
            <div>Email: nshutiyves.info@library.com | Hours: Mon-Sunday 8am-6pm</div>
          </div>
          <div className="mt-3 mt-md-0">
            <Button variant="link" className="text-dark px-2" onClick={() => navigate("/privacy")}>Privacy</Button>
            <Button variant="link" className="text-dark px-2" onClick={() => navigate("/terms")}>Terms</Button>
            <Button variant="link" className="text-dark px-2" onClick={() => navigate("/about")}>Accessibility</Button>
            <span className="ms-3" style={{ fontSize: 22 }}>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-dark me-2">🐦</a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-dark me-2">📘</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-dark">📸</a>
            </span>
          </div>
        </div>
        <div style={{ color: "#888", fontSize: 14, marginTop: 12 }}>
          &copy; {new Date().getFullYear()} Library Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
