import React, { useEffect, useState } from "react";
import studentApi from "../../api/studentApi";

export default function StudentLostBookReports() {
  const [lostBooks, setLostBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLostBooks = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        const books = await studentApi.getMyLostBooks(token);
        setLostBooks(books);
      } catch (err) {
        setError("Failed to load lost book reports.");
      }
      setLoading(false);
    };
    fetchLostBooks();
  }, []);

  return (
    <div className="container mt-4">
      <h2>My Lost Book Reports</h2>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : lostBooks.length === 0 ? (
        <div className="alert alert-info">No lost book reports found.</div>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Book Title</th>
              <th>Reported At</th>
              <th>Status</th>
              <th>Fine Amount</th>
            </tr>
          </thead>
          <tbody>
            {lostBooks.map(report => (
              <tr key={report.id}>
                <td>{report.bookTitle}</td>
                <td>{new Date(report.reportedAt).toLocaleString()}</td>
                <td>{report.status}</td>
                <td>{report.fineAmount ? `$${report.fineAmount}` : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
