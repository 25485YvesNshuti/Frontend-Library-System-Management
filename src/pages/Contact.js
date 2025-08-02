import React, { useState } from "react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = e => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: "", email: "", message: "" });
  };
  return (
    <div style={{ minHeight: "100vh", background: "#e3f0ff" }}>
      <div className="container py-5">
        <h1 className="mb-4 fw-bold text-primary">Contact Us</h1>
        <p style={{ fontSize: 18 }}>
          Have questions or need support? Reach out to our team!
        </p>
        <div className="row mt-4">
          <div className="col-md-6 mb-4 mb-md-0" style={{ fontSize: 17 }}>
            <p><b>Email:</b> nshutiyves70@gmail.com</p>
            <p><b>Phone:</b> + (250) 781-114 017</p>
            <p><b>Address:</b> 123 Library Kigali, Gasabo, Rwanda</p>
          </div>
          <div className="col-md-6">
            <div className="card shadow-sm p-4" style={{ borderRadius: 16 }}>
              <h5 className="mb-3">Send us a message</h5>
              {submitted && <div className="alert alert-success py-2">Thank you for contacting us!</div>}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input type="text" className="form-control" name="name" value={form.name} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" name="email" value={form.email} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea className="form-control" name="message" rows={4} value={form.message} onChange={handleChange} required />
                </div>
                <button type="submit" className="btn btn-primary w-100">Send Message</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
