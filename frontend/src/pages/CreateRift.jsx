
import "./createrift.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
import {API_URL} from "../config.js";

function CreateRift({ onClose, onCreate, user }) {
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/rift/create-rift`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            maxPlayers,
            difficulty,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to create Rift. Please try again.");
        return;
      }

      console.log("Rift created:", data);

      navigate(`/waiting-room/${data.rift.room_code}`);

      onClose();
    } catch (error) {
      console.error("Create Rift error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rift-overlay" onClick={onClose}>
      <div
        className="rift-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CLOSE */}
        <button
          className="rift-close"
          onClick={onClose}
          disabled={loading}
        >
          ×
        </button>

        {/* HEADER */}
        <div className="rift-logo">
          <img src={coderiftLogo} alt="CodeRift" />
        </div>

        <div className="rift-heading">
          <span>ENTER THE ARENA</span>

          <h2>
            CREATE YOUR
            <br />
            <strong>RIFT.</strong>
          </h2>

          <p>
            Set the rules. Invite your friends.
            Then let the code decide the winner.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          {/* PLAYERS */}
          <div className="rift-form-group">
            <label>MAX PLAYERS</label>

            <div className="rift-options">
              {[2, 3, 4].map((number) => (
                <button
                  key={number}
                  type="button"
                  className={`rift-option ${
                    maxPlayers === number ? "selected" : ""
                  }`}
                  onClick={() => setMaxPlayers(number)}
                  disabled={loading}
                >
                  {number}
                </button>
              ))}
            </div>
          </div>

          {/* DIFFICULTY */}
          <div className="rift-form-group">
            <label>DIFFICULTY</label>

            <div className="rift-options difficulty-options">
              {["EASY", "MEDIUM", "HARD"].map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`rift-option difficulty-option ${
                    difficulty === level ? "selected" : ""
                  }`}
                  onClick={() => setDifficulty(level)}
                  disabled={loading}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* INFO */}
          <div className="rift-info">
            <span className="rift-info-icon">
              ◈
            </span>

            <p>
              Same challenge. Different
              languages. One winner.
            </p>
          </div>

          {/* INLINE ERROR */}
          {error && (
            <div className="rift-error">
              <span className="rift-error-icon">!</span>
              <p>{error}</p>
            </div>
          )}

          {/* CREATE */}
          <button
            type="submit"
            className="rift-submit"
            disabled={loading}
          >
            {loading ? "CREATING..." : "CREATE RIFT"}
            {!loading && <span>→</span>}
          </button>
        </form>

        {/* CANCEL */}
        <div className="rift-cancel">
          <button onClick={onClose} disabled={loading}>
            CANCEL
          </button>
        </div>

        {/* FOOTER */}
        <div className="rift-footer">
          <span>2–4 PLAYERS</span>
          <span>REAL-TIME</span>
          <span>ONE WINNER</span>
        </div>
      </div>
    </div>
  );
}

export default CreateRift;
