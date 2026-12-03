import API_BASE_URL from "../config/api.js";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import "../styles/Admin.css";

function AddEvent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    date: "",
    location: "",
    price: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add event");
      }

      alert("Event added successfully!");
      navigate("/admin/events");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <div className="admin-header">
          <div>
            <p className="admin-breadcrumb">Admin / Add Event</p>
            <h1>Add New Event</h1>
            <p className="admin-subtitle">
              Create and publish a new event on EliteEvents.
            </p>
          </div>
        </div>

        <section className="admin-table-section">
          <div className="admin-table-header">
            <div>
              <h2>Event Information</h2>
              <p className="admin-section-label">
                Enter the details of your event below.
              </p>
            </div>
          </div>

          {error && <p className="admin-error">{error}</p>}

          <form onSubmit={handleSubmit} className="add-event-form">
            <label>Event Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter event name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select category</option>
              <option value="Music">Music</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Technology">Technology</option>
              <option value="Sports">Sports</option>
              <option value="Business">Business</option>
              <option value="Workshop">Workshop</option>
              <option value="Other">Other</option>
            </select>

            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe your event"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              required
            />

            <label>Event Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />

            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="Enter event location"
              value={formData.location}
              onChange={handleChange}
              required
            />

            <label>Ticket Price (₹)</label>
            <input
              type="number"
              name="price"
              placeholder="Enter ticket price"
              min="0"
              value={formData.price}
              onChange={handleChange}
              required
            />

            <div className="add-event-actions">
              <button
                type="button"
                className="admin-refresh-btn"
                onClick={() => navigate("/admin")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-add-btn"
                disabled={loading}
              >
                {loading ? "Adding..." : "Publish Event"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default AddEvent;
