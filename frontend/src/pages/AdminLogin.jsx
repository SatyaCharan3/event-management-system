import API_BASE_URL from "../config/api.js";
 
import React from "react";
import { Link, useNavigate } from "react-router-dom";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Invalid credentials");
        return;
      }

      const role = String(data.user?.role || "").toLowerCase();

      if (!data.user || role !== "admin" || !data.token) {
        setMessage("Access denied. Admin account required.");
        return;
      }

      // Save admin login information
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({ ...data.user, role })
      );

      // Admin also goes to Home Page
      navigate("/", { replace: true });

    } catch (error) {
      console.error("Admin Login Error:", error);
      setMessage("Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#10101A",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      fontFamily: "Arial"
    }}>
      <form onSubmit={handleSubmit} style={{
        width: "100%",
        maxWidth: "420px",
        padding: "40px",
        background: "#1B1A2B",
        border: "1px solid #393650",
        borderRadius: "18px",
        textAlign: "center",
        boxSizing: "border-box"
      }}>

        <h1 style={{ color: "#A78BFA" }}>
          EliteEvents.
        </h1>

        <div style={{
          fontSize: "40px",
          margin: "20px"
        }}>
          🛡️
        </div>

        <h2 style={{ color: "white" }}>
          Admin Login
        </h2>

        <p style={{ color: "#AAA5BC" }}>
          Access your administration panel.
        </p>

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            background: "#8657FF",
            color: "white",
            border: "none",
            borderRadius: "9px",
            fontWeight: "bold",
            cursor: "pointer",
            marginTop: "15px",
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? "Verifying..." : "Admin Login →"}
        </button>

        {message && (
          <p style={{
            color: "#FF9B62",
            marginTop: "15px"
          }}>
            {message}
          </p>
        )}

        <p style={{ marginTop: "25px" }}>
          <Link to="/login" style={{ color: "#A78BFA" }}>
            User Login
          </Link>
        </p>

        <Link to="/" style={{
          color: "#FF9B62",
          textDecoration: "none",
          fontSize: "13px"
        }}>
          ← Back to Website
        </Link>

      </form>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginTop: "15px",
  background: "#10101A",
  border: "1px solid #393650",
  borderRadius: "9px",
  color: "white",
  outline: "none",
  boxSizing: "border-box"
};

export default AdminLogin;
