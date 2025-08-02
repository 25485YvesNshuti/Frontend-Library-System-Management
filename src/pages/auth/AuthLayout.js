import React from "react";
import { Outlet } from "react-router-dom";

// You can replace this with any online image or a local image in public folder
const AUTH_IMAGE = "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=800&q=80";

export default function AuthLayout({ children }) {
  return (
    <div className="d-flex min-vh-100 align-items-center justify-content-center bg-light">
      <div className="row w-100" style={{ maxWidth: 1100, minHeight: 600, boxShadow: '0 0 32px #0001', borderRadius: 16, overflow: 'hidden' }}>
        <div className="col-md-6 d-none d-md-flex p-0">
          <img src={AUTH_IMAGE} alt="Library" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div className="col-12 col-md-6 d-flex align-items-center justify-content-center bg-white p-4">
          <div className="w-100" style={{ maxWidth: 400 }}>
            {children || <Outlet />}
          </div>
        </div>
      </div>
    </div>
  );
}
