import React, { useEffect, useState } from "react";
import studentApi from "../api/studentApi";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    studentApi.getCategories()
      .then(setCategories)
      .catch(err => setApiError(err.message));
  }, []);

  return (
    <div className="mb-4">
      <h5>Book Categories</h5>
      {apiError ? (
        <div className="alert alert-danger">{apiError}</div>
      ) : (
        <ul className="list-group">
          {categories.map(cat => (
            <li className="list-group-item" key={cat.id}>
              {cat.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}