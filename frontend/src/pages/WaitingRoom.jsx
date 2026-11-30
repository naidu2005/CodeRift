import {useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import "./waitingroom.css";
import { io } from "socket.io-client";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
import {API_URL,SOCKET_URL} from "../config.js";
function WaitingRoom() {
  const { roomCode } = useParams();

  const [rift, setRift] = useState(null);
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();
  const canStartRift = players.length >= 2;
const startRift = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/rift/start-rift`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          roomCode,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    console.log("Rift started:", data);
  } catch (error) {
    console.error("Start Rift error:", error);
  }
};

const fetchRift = useCallback(async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/api/rift/get-rift/${roomCode}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message);
      return;
    }

    setRift(data.rift);
    setPlayers(data.players);

    // If the Rift is already playing, go directly to the game
    if (data.rift.status === "playing") {
      navigate(`/game/${roomCode}`);
      return;
    }

    setLoading(false);

  } catch (error) {
    console.error("Waiting Room error:", error);
  }
}, [roomCode, navigate]);


useEffect(() => {
  const token = localStorage.getItem("token");

const socket = io(`${SOCKET_URL}`, {
  auth: {
    token,
  },
});

  socket.emit("join-rift", roomCode);

  socket.on("player-joined", () => {
    fetchRift();
  });

  socket.on("countdown-tick", ({ countdown }) => {
    setCountdown(countdown);
  });

  socket.on("rift-playing", () => {
    setCountdown(null);
    navigate(`/game/${roomCode}`);

    console.log("Rift is now playing");
  });

  // eslint-disable-next-line react-hooks/set-state-in-effect
  fetchRift();

  return () => {
    socket.disconnect();
  };
}, [roomCode, fetchRift, navigate]);

    if (loading) {
    return (
      <div className="waiting-room">
        <div className="waiting-loading">
          LOADING RIFT...
        </div>
      </div>
    );
  }


  if (countdown !== null) {
  return (
    <div className="waiting-room">
      <div className="waiting-container">
        <div className="countdown-screen">
          <div className="countdown-label">
            RIFT STARTING
          </div>

          <div className="countdown-number">
            {countdown}
          </div>
        </div>
      </div>
    </div>
  );
}

  return (
    <div className="waiting-room">
      <div className="waiting-container">

        <div className="waiting-header">
          <div className="waiting-logo">
            <img src={coderiftLogo} alt="Coderift Logo" />
          </div>

          <div className="waiting-status">
            ● WAITING
          </div>
        </div>

        <div className="room-code-section">
          <p className="section-label">RIFT ID</p>

          <div className="room-code">
            {rift.room_code}
          </div>

          <p className="room-hint">
            Share this code with your opponents
          </p>
        </div>

        <div className="rift-info">
          <div className="info-box">
            <span>PLAYERS</span>
            <strong>
              {players.length} / {rift.max_players}
            </strong>
          </div>

          <div className="info-box">
            <span>DIFFICULTY</span>
            <strong>{rift.difficulty}</strong>
          </div>
        </div>

        <div className="players-section">
          <div className="players-heading">
            <span>PLAYERS</span>
            <span>{players.length}/{rift.max_players}</span>
          </div>

          <div className="players-list">
            {players.map((player) => (
              <div
                className="player-row"
                key={player.user_id}
              >
                <div className="player-name">
                  <span className="player-dot">●</span>
                  {player.username}

                  {player.user_id === user?.id && (
                    <span className="you-label">
                      YOU
                    </span>
                  )}
                </div>

                {player.user_id === rift.host_id && (
                  <span className="host-label">
                    RIFT LEADER
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

<div className="waiting-footer">

  {user?.id === rift.host_id ? (
    <>
      {!canStartRift && (
        <div className="waiting-message">
          <span>●</span>
          WAITING FOR AT LEAST ONE MORE RIFTER...
        </div>
      )}

      <button
        className="start-rift-btn"
        onClick={startRift}
        disabled={!canStartRift}
      >
        {canStartRift ? "START RIFT" : "WAITING FOR RIFTERS"}
      </button>
    </>
  ) : (
    <div className="waiting-message">
      <span>●</span>
      {canStartRift
        ? "WAITING FOR RIFT LEADER TO START..."
        : "WAITING FOR MORE RIFTERS..."}
    </div>
  )}

</div>

      </div>
    </div>
  );
}

export default WaitingRoom;