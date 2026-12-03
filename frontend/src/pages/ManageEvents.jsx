import API_BASE_URL from "../config/api.js";

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";

const API = `${API_BASE_URL}/events`;

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const token = localStorage.getItem("token");

  // FETCH EVENTS
  const loadEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch events");
      }

      setEvents(
        Array.isArray(data.events)
          ? data.events
          : Array.isArray(data)
            ? data
            : []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // DELETE EVENT
  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setDeleting(id);
      setError("");
      setSuccess("");

      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete event");
      }

      setEvents(previous =>
        previous.filter(event => event._id !== id)
      );

      setSelectedEvent(null);
      setSuccess("Event deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  // OPEN EDIT FORM
  const openEdit = (event) => {
    setEditingEvent({
      ...event,
      name: event.name || "",
      category: event.category || "",
      date: event.date
        ? new Date(event.date).toISOString().slice(0, 10)
        : "",
      location: event.location || "",
      price: event.price ?? ""
    });

    setSelectedEvent(null);
    setError("");
    setSuccess("");
  };

  // UPDATE EVENT
  const updateEvent = async (e) => {
    e.preventDefault();

    if (!token) {
      setError("Admin token not found. Please login again.");
      return;
    }

    if (!Number.isFinite(Number(editingEvent.price)) ||
        Number(editingEvent.price) < 0) {
      setError("Please enter a valid ticket price.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedData = {
        name: editingEvent.name.trim(),
        category: editingEvent.category.trim(),
        date: editingEvent.date,
        location: editingEvent.location.trim(),
        price: Number(editingEvent.price)
      };

      const response = await fetch(`${API}/${editingEvent._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update event");
      }

      const updatedEvent = data.event;

      if (!updatedEvent) {
        throw new Error("Updated event was not returned by server");
      }

      setEvents(previous =>
        previous.map(event =>
          event._id === updatedEvent._id
            ? updatedEvent
            : event
        )
      );

      setEditingEvent(null);
      setSuccess("Event updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // CATEGORIES
  const categories = [
    "All",
    ...new Set(events.map(event => event.category).filter(Boolean))
  ];

  // SEARCH AND FILTER
  const filteredEvents = events.filter(event => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      event.name?.toLowerCase().includes(searchText) ||
      event.location?.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || event.category === category;

    return matchesSearch && matchesCategory;
  });

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="admin-page">

      <AdminSidebar />

      <main className="admin-main">

        {/* HEADER */}
        <header className="admin-header">
          <div>
            <p className="admin-breadcrumb">
              ELITEEVENTS / ADMIN PANEL / EVENTS
            </p>

            <h1>Manage Events</h1>

            <p className="admin-subtitle">
              View, edit, search and manage all your events.
            </p>
          </div>

          <Link to="/admin/add-event" className="admin-add-btn">
            + Add New Event
          </Link>
        </header>

        {/* STATISTICS */}
        <section className="admin-stats">

          <div className="admin-stat-card">
            <div className="stat-icon violet-icon">◈</div>
            <p>Total Events</p>
            <h2>{events.length}</h2>
            <span>Events on platform</span>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon orange-icon">⌕</div>
            <p>Search Results</p>
            <h2>{filteredEvents.length}</h2>
            <span>Matching events</span>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon violet-icon">✦</div>
            <p>Categories</p>
            <h2>{categories.length - 1}</h2>
            <span>Available categories</span>
          </div>

        </section>

        {/* EVENTS TABLE */}
        <section className="admin-table-section">

          <div className="admin-table-header">
            <div>
              <p className="admin-section-label">
                EVENT MANAGEMENT
              </p>
              <h2>All Events</h2>
            </div>

            <button
              className="admin-refresh-btn"
              onClick={loadEvents}
              disabled={loading}
            >
              ↻ {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="event-filters">

            <input
              type="text"
              placeholder="Search by event name or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="event-search"
            />

            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="event-filter"
            >
              {categories.map(item => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>

          </div>

          {/* SUCCESS */}
          {success && (
            <div className="admin-success">
              {success}
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div className="admin-error">
              {error}
              <button onClick={loadEvents}>Retry</button>
            </div>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="admin-empty">
              Loading events...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="admin-empty">
              <div className="empty-icon">✦</div>
              <h3>No Events Found</h3>
              <p>Try another search or add a new event.</p>

              <Link to="/admin/add-event" className="admin-add-btn">
                + Create Event
              </Link>
            </div>
          ) : (

            <div className="admin-table-wrapper">

              <table className="admin-table">

                <thead>
                  <tr>
                    <th>EVENT NAME</th>
                    <th>CATEGORY</th>
                    <th>DATE</th>
                    <th>LOCATION</th>
                    <th>PRICE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map(event => (
                    <tr key={event._id}>

                      <td>
                        <strong>{event.name}</strong>
                      </td>

                      <td>
                        <span className="event-category">
                          {event.category || "General"}
                        </span>
                      </td>

                      <td>{formatDate(event.date)}</td>

                      <td>{event.location || "N/A"}</td>

                      <td className="event-price">
                        ₹{Number(event.price || 0).toLocaleString("en-IN")}
                      </td>

                      <td>
                        <div className="event-action-buttons">

                          <button
                            className="event-view-btn"
                            onClick={() => setSelectedEvent(event)}
                          >
                            View
                          </button>

                          <button
                            className="event-edit-btn"
                            onClick={() => openEdit(event)}
                          >
                            Edit
                          </button>

                          <button
                            className="event-delete-btn"
                            onClick={() => deleteEvent(event._id)}
                            disabled={deleting === event._id}
                          >
                            {deleting === event._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* VIEW EVENT MODAL */}
        {selectedEvent && (
          <div className="event-modal-overlay">

            <div className="event-modal">

              <div className="event-modal-header">
                <h2>Event Details</h2>

                <button onClick={() => setSelectedEvent(null)}>
                  ✕
                </button>
              </div>

              <div className="event-modal-body">

                <h3>{selectedEvent.name}</h3>

                <p>
                  <strong>Category:</strong>{" "}
                  {selectedEvent.category || "General"}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {formatDate(selectedEvent.date)}
                </p>

                <p>
                  <strong>Location:</strong>{" "}
                  {selectedEvent.location || "N/A"}
                </p>

                <p>
                  <strong>Ticket Price:</strong>{" "}
                  ₹{Number(selectedEvent.price || 0).toLocaleString("en-IN")}
                </p>

                <p>
                  <strong>Event ID:</strong>{" "}
                  {selectedEvent._id}
                </p>

              </div>

              <div className="event-modal-footer">

                <button
                  className="event-edit-btn"
                  onClick={() => openEdit(selectedEvent)}
                >
                  Edit Event
                </button>

                <button
                  className="event-close-btn"
                  onClick={() => setSelectedEvent(null)}
                >
                  Close
                </button>

              </div>

            </div>
          </div>
        )}

        {/* EDIT EVENT MODAL */}
        {editingEvent && (
          <div className="event-modal-overlay">

            <div className="event-modal">

              <div className="event-modal-header">
                <h2>Edit Event</h2>

                <button
                  onClick={() => setEditingEvent(null)}
                  disabled={saving}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={updateEvent}>

                <div className="event-modal-body">

                  <label>Event Name</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.name}
                    onChange={e =>
                      setEditingEvent({
                        ...editingEvent,
                        name: e.target.value
                      })
                    }
                  />

                  <label>Category</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.category}
                    onChange={e =>
                      setEditingEvent({
                        ...editingEvent,
                        category: e.target.value
                      })
                    }
                  />

                  <label>Event Date</label>
                  <input
                    type="date"
                    required
                    value={editingEvent.date}
                    onChange={e =>
                      setEditingEvent({
                        ...editingEvent,
                        date: e.target.value
                      })
                    }
                  />

                  <label>Location</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.location}
                    onChange={e =>
                      setEditingEvent({
                        ...editingEvent,
                        location: e.target.value
                      })
                    }
                  />

                  <label>Ticket Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingEvent.price}
                    onChange={e =>
                      setEditingEvent({
                        ...editingEvent,
                        price: e.target.value
                      })
                    }
                  />

                </div>

                <div className="event-modal-footer">

                  <button
                    type="submit"
                    className="event-edit-btn"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="event-close-btn"
                    onClick={() => setEditingEvent(null)}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                </div>

              </form>

            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="admin-footer">
          © 2026 EliteEvents. Admin Control Panel.
        </footer>

      </main>
    </div>
  );
}
