
import "./joinrift.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
import {API_URL} from "../config.js";
function JoinRift({ onClose, user }) {
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const code = roomCode.trim().toUpperCase();

    if (code.length !== 6) {
      setError("Please enter a valid 6-character Rift code.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/rift/join-rift`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            roomCode: code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to join this Rift.");
        return;
      }

      console.log("Joined Rift:", data);

      navigate(`/waiting-room/${data.rift.room_code}`);

    } catch (error) {
      console.error("Join Rift error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="join-overlay" onClick={onClose}>
      <div
        className="join-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CLOSE */}
        <button
          className="join-close"
          onClick={onClose}
        >
          ×
        </button>

        {/* HEADER */}
        <div className="join-logo">
          <img src={coderiftLogo} alt="CodeRift" />
        </div>

        <div className="join-heading">
          <span>ENTER THE ARENA</span>

          <h2>
            JOIN THE
            <br />
            <strong>RIFT.</strong>
          </h2>

          <p>
            Enter the room code shared by
            your opponent.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="join-form-group">
            <label>RIFT CODE</label>

            <input
              type="text"
              placeholder="ENTER 6-DIGIT CODE"
              value={roomCode}
              onChange={(e) => {
                setRoomCode(e.target.value.toUpperCase());
                setError("");
              }}
              maxLength={6}
              required
              disabled={loading}
            />
          </div>

          {/* INLINE ERROR */}
          {error && (
            <div className="join-error">
              <span className="join-error-icon">!</span>
              <p>{error}</p>
            </div>
          )}

          <div className="join-info">
            <span className="join-info-icon">◈</span>

            <p>
              Get the Rift code from the host
              and enter it above.
            </p>
          </div>

          <button
            type="submit"
            className="join-submit"
            disabled={loading}
          >
            {loading ? "JOINING..." : "JOIN RIFT"}
            {!loading && <span>→</span>}
          </button>
        </form>

        {/* CANCEL */}
        <div className="join-cancel">
          <button onClick={onClose} disabled={loading}>
            CANCEL
          </button>
        </div>

        {/* FOOTER */}
        <div className="join-footer">
          <span>2–4 PLAYERS</span>
          <span>REAL-TIME</span>
          <span>CODE. CLASH. WIN.</span>
        </div>
      </div>
    </div>
  );
}

export default JoinRift;
