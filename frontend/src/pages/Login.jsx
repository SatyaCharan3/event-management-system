import API_BASE_URL from "../config/api.js";

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: form.email.trim().toLowerCase(),
            password: form.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Invalid email or password");
        return;
      }

      const role = String(data.user?.role || "").toLowerCase();

      if (!data.token || !data.user || !["admin", "user"].includes(role)) {
        setMessage("Invalid login response from server.");
        return;
      }

      // Save login information
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({ ...data.user, role })
      );

      // Both Admin and User go to Home Page
      navigate("/", { replace: true });

    } catch (error) {
      console.error("Login Error:", error);
      setMessage("Cannot connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>

        <h1 style={styles.logo}>EliteEvents.</h1>

        <p style={styles.tagline}>
          YOUR EVENTS. YOUR MOMENTS.
        </p>

        <h2 style={styles.heading}>Welcome Back</h2>

        <p style={styles.subtitle}>
          Login to continue your event journey.
        </p>

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
          required
          style={styles.input}
        />

        <div style={styles.passwordBox}>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            style={styles.passwordInput}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={styles.showButton}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? "Logging in..." : "Login →"}
        </button>

        {message && (
          <p style={{
            color: "#FF6B6B",
            marginTop: "15px"
          }}>
            {message}
          </p>
        )}

        <p style={styles.footer}>
          Don't have an account?{" "}
          <Link to="/signup" style={styles.link}>
            Sign Up
          </Link>
        </p>

        <Link to="/" style={styles.backLink}>
          ← Back to Home
        </Link>

      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    background: "#10101A",
    fontFamily: "Arial, sans-serif"
  },

  form: {
    width: "100%",
    maxWidth: "400px",
    padding: "40px",
    borderRadius: "20px",
    background: "#1B1A2B",
    border: "1px solid #302D48",
    textAlign: "center",
    boxShadow: "0 15px 50px rgba(0,0,0,0.35)",
    boxSizing: "border-box"
  },

  logo: {
    color: "#A78BFA",
    fontSize: "32px",
    marginBottom: "5px"
  },

  tagline: {
    color: "#FF9B62",
    fontSize: "10px",
    letterSpacing: "3px",
    marginBottom: "35px"
  },

  heading: {
    color: "#F5F3FF",
    fontSize: "27px"
  },

  subtitle: {
    color: "#AAA5BC",
    marginBottom: "25px"
  },

  input: {
    width: "100%",
    padding: "14px",
    margin: "10px 0",
    boxSizing: "border-box",
    background: "#10101A",
    border: "1px solid #393650",
    color: "white",
    borderRadius: "9px",
    outline: "none"
  },

  passwordBox: {
    display: "flex",
    alignItems: "center",
    background: "#10101A",
    border: "1px solid #393650",
    borderRadius: "9px",
    margin: "10px 0"
  },

  passwordInput: {
    flex: 1,
    minWidth: 0,
    padding: "14px",
    background: "transparent",
    border: "none",
    color: "white",
    outline: "none"
  },

  showButton: {
    background: "transparent",
    border: "none",
    color: "#A78BFA",
    cursor: "pointer",
    padding: "10px"
  },

  button: {
    width: "100%",
    padding: "14px",
    marginTop: "18px",
    background: "#8657FF",
    color: "white",
    border: "none",
    borderRadius: "9px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "15px"
  },

  footer: {
    color: "#AAA5BC",
    marginTop: "25px"
  },

  link: {
    color: "#A78BFA",
    textDecoration: "none",
    fontWeight: "bold"
  },

  backLink: {
    display: "block",
    marginTop: "20px",
    color: "#FF9B62",
    textDecoration: "none",
    fontSize: "13px"
  }
};

export default Login;
