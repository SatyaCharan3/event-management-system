
import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import "../styles/Admin.css";

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <aside className="admin-sidebar">

      {/* LOGO */}
      <div className="admin-logo">
        <h2>Elite<span>Events</span></h2>
        <p>ADMIN PANEL</p>
      </div>

      {/* MAIN MENU */}
      <div className="admin-menu">
        <p className="menu-heading">MAIN MENU</p>

        <NavLink
          to="/admin"
          end
          className={({ isActive }) =>
            isActive ? "admin-link active" : "admin-link"
          }
        >
          <span>▦</span> Dashboard
        </NavLink>

        <NavLink
          to="/admin/events"
          className={({ isActive }) =>
            isActive ? "admin-link active" : "admin-link"
          }
        >
          <span>◈</span> Manage Events
        </NavLink>

        <NavLink
          to="/admin/add-event"
          className={({ isActive }) =>
            isActive ? "admin-link active" : "admin-link"
          }
        >
          <span>＋</span> Add New Event
        </NavLink>

        <NavLink
          to="/admin/bookings"
          className={({ isActive }) =>
            isActive ? "admin-link active" : "admin-link"
          }
        >
          <span>▤</span> Manage Bookings
        </NavLink>

        {/* QR TICKET SCANNER */}
        <NavLink
          to="/admin/ticket-scanner"
          className={({ isActive }) =>
            isActive ? "admin-link active" : "admin-link"
          }
        >
          <span>▣</span> QR Ticket Scanner
        </NavLink>

        <NavLink
          to="/admin/users"
          className={({ isActive }) =>
            isActive ? "admin-link active" : "admin-link"
          }
        >
          <span>♙</span> Manage Users
        </NavLink>
      </div>

      {/* BOTTOM MENU */}
      <div className="admin-bottom">

        <Link to="/" className="admin-link">
          <span>↗</span> Visit Main Website
        </Link>

        <button
          className="admin-logout"
          onClick={handleLogout}
        >
          <span>⇥</span> Logout
        </button>

        {/* ADMIN PROFILE */}
        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div>
            <h4>Administrator</h4>
            <p>Super Admin</p>
          </div>
        </div>

      </div>

    </aside>
  );
}

export default AdminSidebar;

