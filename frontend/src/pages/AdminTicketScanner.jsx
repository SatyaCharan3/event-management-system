import API_BASE_URL from "../config/api.js";

import React, { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import AdminSidebar from "../components/AdminSidebar";
import "./AdminTicketScanner.css";

const API_URL = `${API_BASE_URL}/bookings`;

function AdminTicketScanner() {
  const scannerRef = useRef(null);
  const processingRef = useRef(false);

  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [scannerReady, setScannerReady] = useState(false);

  const validateTicket = async (ticketCode) => {
    if (processingRef.current) return;

    processingRef.current = true;
    setProcessing(true);
    setError("");
    setResult(null);

    if (scannerRef.current) {
      try {
        scannerRef.current.pause(true);
      } catch {
        // Scanner may already be paused.
      }
    }

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Admin login session expired. Please log in again.");
      }

      const response = await fetch(`${API_URL}/validate-ticket`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ ticketCode })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Ticket validation failed.");
      }

      setResult(data.booking || {});
    } catch (err) {
      setError(err.message || "Unable to validate this ticket.");
    } finally {
      setProcessing(false);
      processingRef.current = false;
    }
  };

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "eliteevents-qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true
      },
      false
    );

    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        validateTicket(decodedText.trim());
      },
      () => {
        // Ignore repeated camera scan messages.
      }
    );

    setScannerReady(true);

    return () => {
      scannerRef.current = null;

      scanner.clear().catch(() => {
        // Ignore cleanup errors.
      });
    };
  }, []);

  const handleScanNext = () => {
    setResult(null);
    setError("");

    if (scannerRef.current) {
      try {
        scannerRef.current.resume();
      } catch {
        setError("Unable to restart the scanner. Please refresh the page.");
      }
    }
  };

  const getValue = (value) => {
    if (value === null || value === undefined || value === "") {
      return "Not available";
    }

    return value;
  };

  const event = result?.event || {};
  const user = result?.user || {};

  return (
    <div className="admin-ticket-page">

      <AdminSidebar />

      <main className="ticket-scanner-main">

        {/* HEADER */}
        <div className="ticket-scanner-header">
          <div>
            <p className="ticket-eyebrow">ELITEEVENTS ADMIN</p>
            <h1>QR Ticket Scanner</h1>
            <p>
              Scan and verify customer tickets before allowing event entry.
            </p>
          </div>

          <div className="scanner-header-icon">▣</div>
        </div>

        {/* INFORMATION CARDS */}
        <div className="scanner-info-grid">

          <div className="scanner-info-card">
            <div className="scanner-info-icon purple">▣</div>
            <div>
              <h3>Scan QR Code</h3>
              <p>Scan the customer's event ticket.</p>
            </div>
          </div>

          <div className="scanner-info-card">
            <div className="scanner-info-icon orange">✓</div>
            <div>
              <h3>Verify Payment</h3>
              <p>Only valid paid tickets are accepted.</p>
            </div>
          </div>

          <div className="scanner-info-card">
            <div className="scanner-info-icon green">↗</div>
            <div>
              <h3>Allow Entry</h3>
              <p>Successfully scanned tickets are marked used.</p>
            </div>
          </div>

        </div>

        {/* SCANNER CONTENT */}
        <div className="scanner-content-grid">

          <section className="scanner-camera-card">

            <div className="scanner-card-heading">
              <div>
                <h2>Scan Customer Ticket</h2>
                <p>Position the QR code inside the camera frame.</p>
              </div>

              <span className="scanner-live-label">
                <span></span> LIVE SCANNER
              </span>
            </div>

            <div className="scanner-camera-area">
              <div id="eliteevents-qr-reader"></div>
            </div>

            {processing && (
              <div className="scanner-message scanner-processing">
                <span className="scanner-spinner"></span>
                Validating ticket. Please wait...
              </div>
            )}

            {!processing && !result && !error && (
              <div className="scanner-instruction">
                <span>✦</span>
                Camera access is required to scan QR tickets.
              </div>
            )}

            {error && (
              <div className="scanner-message scanner-error">
                <strong>✕ Invalid Ticket</strong>
                <p>{error}</p>
                <button onClick={handleScanNext}>
                  Scan Another Ticket
                </button>
              </div>
            )}

          </section>

          {/* RESULT PANEL */}
          <section className="scanner-result-card">

            <div className="scanner-result-heading">
              <h2>Verification Result</h2>
              <p>Ticket information will appear here.</p>
            </div>

            {!result && !error && (
              <div className="scanner-empty">
                <div className="scanner-empty-icon">▣</div>
                <h3>Waiting for Scan</h3>
                <p>
                  Scan a customer's QR ticket to see its verification
                  status and booking information.
                </p>
              </div>
            )}

            {result && (
              <div className="scanner-success-result">

                <div className="ticket-success-icon">✓</div>

                <h3>Ticket Verified!</h3>
                <p className="ticket-success-caption">
                  Entry allowed. This ticket has been marked as used.
                </p>

                <div className="ticket-status-pill">
                  <span></span> VALID · USED
                </div>

                <div className="ticket-detail-list">

                  <div className="ticket-detail-row">
                    <span>Attendee</span>
                    <strong>
                      {getValue(result.attendeeName || user.name)}
                    </strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Email</span>
                    <strong>
                      {getValue(result.attendeeEmail || user.email)}
                    </strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Event</span>
                    <strong>
                      {getValue(event.title || event.eventName || event.name)}
                    </strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Booking Reference</span>
                    <strong>
                      {getValue(result.bookingReference)}
                    </strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Tickets</span>
                    <strong>{getValue(result.quantity)}</strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Payment</span>
                    <strong className="paid-text">
                      {getValue(result.paymentStatus)}
                    </strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Booking Status</span>
                    <strong>{getValue(result.bookingStatus)}</strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Ticket Status</span>
                    <strong className="used-text">
                      {getValue(result.ticketStatus)}
                    </strong>
                  </div>

                  <div className="ticket-detail-row">
                    <span>Checked In At</span>
                    <strong>
                      {result.checkedInAt
                        ? new Date(result.checkedInAt).toLocaleString()
                        : "Not available"}
                    </strong>
                  </div>

                </div>

                <button
                  className="scan-next-button"
                  onClick={handleScanNext}
                >
                  Scan Next Ticket
                </button>

              </div>
            )}

            {error && !result && (
              <div className="scanner-error-details">
                <div className="scanner-error-icon">!</div>
                <h3>Entry Not Allowed</h3>
                <p>
                  This ticket could not be accepted. Check the error message
                  in the scanner panel.
                </p>
              </div>
            )}

          </section>

        </div>

        {/* FOOTER NOTE */}
        <div className="scanner-security-note">
          <span>🔒</span>
          Ticket validation is performed securely by the EliteEvents backend.
        </div>

      </main>
    </div>
  );
}

export default AdminTicketScanner;
