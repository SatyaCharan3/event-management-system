import API_BASE_URL from "../config/api.js";

import React, { useEffect, useState } from "react";
import "./ManageUsers.css";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${API_BASE_URL}/users`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Unable to fetch users");
        }

        const data = await response.json();
        setUsers(Array.isArray(data) ? data : data.users || []);
      } catch (error) {
        console.error(error);
        setError(error.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="manage-users-page">
      <div className="users-header">
        <div>
          <span className="users-eyebrow">ADMINISTRATION</span>
          <h1>Manage Users</h1>
          <p>View and monitor registered members of EliteEvents.</p>
        </div>

        <div className="users-total-card">
          <span>Total Registered</span>
          <strong>{loading ? "..." : users.length}</strong>
          <small>Platform users</small>
        </div>
      </div>

      <div className="users-content-card">
        <div className="users-card-header">
          <div>
            <h2>Registered Users</h2>
            <p>All users registered on your platform</p>
          </div>

          <span className="users-count">
            {users.length} Users
          </span>
        </div>

        {loading ? (
          <div className="users-message">
            <div className="users-loader"></div>
            <p>Loading registered users...</p>
          </div>
        ) : error ? (
          <div className="users-message users-error">
            <span>!</span>
            <p>{error}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="users-message">
            <div className="users-empty-icon">♙</div>
            <h3>No users found</h3>
            <p>Registered users will appear here.</p>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>USER</th>
                  <th>EMAIL ADDRESS</th>
                  <th>ROLE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-name-cell">
                        <div className="user-avatar">
                          {(user.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span>{user.name || "Unnamed User"}</span>
                      </div>
                    </td>

                    <td className="user-email">
                      {user.email}
                    </td>

                    <td>
                      <span className={`user-role ${
                        String(user.role).toLowerCase() === "admin"
                          ? "admin-role"
                          : "regular-role"
                      }`}>
                        {user.role || "user"}
                      </span>
                    </td>

                    <td>
                      <span className="user-status">
                        <span className="status-dot"></span>
                        Registered
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="users-footer">
        <span>EliteEvents Admin Panel</span>
        <span>USER MANAGEMENT</span>
      </div>
    </div>
  );
}

export default ManageUsers;
