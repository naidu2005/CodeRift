
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./leaderboard.css";
import {API_URL} from "../config.js";
function Leaderboard({ roomCode }) {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

useEffect(() => {
  const fetchLeaderboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/rift/get-leaderboard/${roomCode}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load leaderboard");
      }

      setPlayers(data.leaderboard);
    } catch (err) {
      console.error("Leaderboard error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchLeaderboard();
}, [roomCode]);

    if (loading) {
        return <div className="lb-message">LOADING RESULTS...</div>;
    }

    if (error) {
        return <div className="lb-message">{error}</div>;
    }

    return (
        <section className="lb-section">

            <div className="lb-heading">
                <span>01 / FINAL STANDINGS</span>
                <h2>THE <strong>WINNER.</strong></h2>
                <p>Three rounds. One final ranking.</p>
            </div>

            <div className="lb-card">

                <div className="lb-header">
                    <span>RIFT #{roomCode}</span>
                    <span>FINAL RESULTS</span>
                </div>

                <div className="lb-columns">
                    <span>RANK</span>
                    <span>PLAYER</span>
                    <span>R1</span>
                    <span>R2</span>
                    <span>R3</span>
                    <span>TOTAL</span>
                </div>
{players.map((player, index) => {
    const rank = players.findIndex(
        (p) => Number(p.total_score) === Number(player.total_score)
    ) + 1;

    const isWinner =
        Number(player.total_score) === Number(players[0]?.total_score);

    return (
        <div
            className={`lb-row ${isWinner ? "lb-first" : ""}`}
            key={player.user_id}
        >
<span className="lb-rank">
    {String(rank).padStart(2, "0")}
</span>

                        <div className="lb-player">
                            <span className="lb-player-dot"></span>
                            <span>{player.username}</span>
{isWinner && (
    <span className="lb-winner">WINNER</span>
)}
                        </div>

                        <span className="lb-round-score">
                            {Number(player.round_1_score)}
                        </span>

                        <span className="lb-round-score">
                            {Number(player.round_2_score)}
                        </span>

                        <span className="lb-round-score">
                            {Number(player.round_3_score)}
                        </span>

                        <strong className="lb-total">
                            {Number(player.total_score)}
                        </strong>
                    </div>
                );
            })}

                {players.length === 0 && (
                    <div className="lb-message">
                        NO PLAYER RESULTS FOUND
                    </div>
                )}

                <div className="lb-footer">
                    <span>CODE. COMPETE. CONQUER.</span>
                    <span>{players.length} PLAYERS</span>
                </div>

            </div>
            <div className="lb-actions">
    <button
        className="lb-dashboard-btn"
        onClick={() => navigate("/dashboard")}
    >
        BACK TO DASHBOARD
    </button>
</div>
        </section>
    );
}

export default Leaderboard;
