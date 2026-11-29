import "./dashboard.css";
import CreateRift from "./CreateRift";
import JoinRift from "./JoinRift";
import MatchHistoryModal from "../components/MatchHistoryModal";
import { useState, useEffect } from "react";
import crp from "../assets/coderift_passport_logo-removebg-preview.png";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
function Dashboard({  onLogout }) {
const [showCreateRift, setShowCreateRift] = useState(false);
const [showJoinRift, setShowJoinRift] = useState(false);
const user = JSON.parse(localStorage.getItem("user"));
const [stats, setStats] = useState(null);
const [matchHistory, setMatchHistory] = useState([]);
const [statsLoading, setStatsLoading] = useState(true);
const [showFullHistory, setShowFullHistory] = useState(false);
const [showProfile, setShowProfile] = useState(false);
<button
  className="dashboard-avatar"
  onClick={() => setShowProfile(!showProfile)}
  title="Profile"
>
  {user?.username?.charAt(0)?.toUpperCase() || "N"}
</button>

const fetchStats = async () => {
  if (!user?.id) return;

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      "http://localhost:5000/api/rift/dashboard-stats",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message);
    }

    setStats(data.stats);
    setMatchHistory(data.matchHistory);
  } catch (error) {
    console.error("Dashboard stats error:", error);
  } finally {
    setStatsLoading(false);
  }
};

const handleLogout = () => {
  if (onLogout) {
    onLogout();
  }
};
useEffect(() => {
  fetchStats();

  const handleFocus = () => {
    fetchStats();
  };

  window.addEventListener("focus", handleFocus);

  return () => {
    window.removeEventListener("focus", handleFocus);
  };
}, [user?.id]);
  return (
    <div className="dashboard-page">

      {/* ================= NAVBAR ================= */}

      <header className="dashboard-navbar">

        <div className="dashboard-logo">
          <img
  src={coderiftLogo}
  alt="CodeRift"
  className="dashboard-logo"
/>
        </div>

        {/* <nav className="dashboard-nav">
          <a className="active" href="#">
            Arena
          </a>

        </nav> */}

        <div className="dashboard-actions">

<button
  className="dashboard-avatar"
  onClick={() => setShowProfile(!showProfile)}
  title="Profile"
>
  {user?.username?.charAt(0)?.toUpperCase() || "N"}
</button>
        </div>

      </header>


      {/* ================= MAIN ================= */}

      <main className="dashboard-main">

        {/* ================= LEFT COLUMN ================= */}

        <section className="dashboard-left">

          {/* PROFILE CARD */}

{/* PROFILE CARD */}
<div className="dashboard-card profile-card">

  <div className="profile-header">
    <img
      src={crp}
      alt="CodeRift"
      className="profile-logo"
    />

    <div className="profile-name">
      {user?.username || "NeonCoder_01"}
    </div>
  </div>

  <div className="profile-rank">
    Rank: <strong>Coming Soon</strong>
  </div>

  <div className="profile-stat">
    <span>Win Rate</span>
    <strong>{stats?.winRate ?? 0}%</strong>
  </div>

  <div className="profile-stat">
    <span>Rifts Won</span>
    <strong>{stats?.riftsWon ?? 0}</strong>
  </div>

</div>


          {/* CURRENT STREAK */}

          <div className="dashboard-card streak-card">

            <div className="card-title purple-title">
              <span className="purple-icon">ϟ</span>
              CURRENT STREAK
            </div>

            <div className="streak-number">
              {String(stats?.currentStreak ?? 0).padStart(2, "0")}
            </div>

            <div className="streak-label">
              WINS IN A ROW
            </div>

            <div className="streak-divider"></div>

            <div className="streak-row">
              <span>LAST RESULT</span>

              <strong className="victory">
                	{stats?.lastResult ?? "No matches"}
              </strong>
            </div>

            <div className="streak-row">
              <span>BEST STREAK</span>

              <strong>
                {String(stats?.bestStreak ?? 0).padStart(2, "0")}
              </strong>
            </div>

          </div>

        </section>


        {/* ================= CENTER CONSOLE ================= */}

        <section className="console-section">

<div className="console-device">

  <div className="console-handle"></div>

  {/* CODING SCREEN */}
  <div className="console-screen">

    <div className="dashboard-arena">

      {/* TOP BAR */}

      <div className="arena-topbar">

        <div className="window-controls">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="round-label">
          ROUND 02
        </div>

        <div className="timer">
          01:42
        </div>

      </div>


      {/* ARENA BODY */}

      <div className="arena-body">

        {/* PROBLEM */}

        <div className="problem-panel">

          <div className="panel-label">
            PROBLEM
          </div>

          <h3>
            Two Sum
          </h3>

          <p>
            Given an array of integers, return indices
            of the two numbers that add up to a target.
          </p>

          <div className="code-example">

            <span>Input</span>

            <code>
              [2, 7, 11, 15], 9
            </code>

            <span>Output</span>

            <code>
              [0, 1]
            </code>

          </div>

        </div>


        {/* CODE EDITOR */}

        <div className="editor-panel">

          <div className="editor-header">

            <span>
              solution.js
            </span>

            <span className="language">
              JS
            </span>

          </div>


          <div className="code">

            <div>
              <span className="line-number">
                01
              </span>

              <span className="purple">
                function
              </span>{" "}

              <span className="cyan">
                twoSum
              </span>

              (nums, target) {"{"}

            </div>


            <div>
              <span className="line-number">
                02
              </span>

              &nbsp;&nbsp;

              <span className="purple">
                const
              </span>{" "}

              map =

              <span className="purple">
                new
              </span>{" "}

              Map();

            </div>


            <div>
              <span className="line-number">
                03
              </span>
            </div>


            <div>
              <span className="line-number">
                04
              </span>

              &nbsp;&nbsp;

              <span className="purple">
                for
              </span>{" "}

              (<span className="purple">
                let
              </span>{" "}

              i = 0;

            </div>


            <div>
              <span className="line-number">
                05
              </span>

              &nbsp;&nbsp;&nbsp;&nbsp;

              i &lt; nums.length;

              i++) {"{"}

            </div>


            <div>
              <span className="line-number">
                06
              </span>

              &nbsp;&nbsp;&nbsp;&nbsp;

              <span className="comment">
                // find complement
              </span>

            </div>


            <div>
              <span className="line-number">
                07
              </span>

              &nbsp;&nbsp;

              {"}"}

            </div>


            <div>
              <span className="line-number">
                08
              </span>

              {"}"}

            </div>


            {/* BLINKING CURSOR */}

            <div className="cursor"></div>

          </div>

        </div>

      </div>

    </div>

  </div>


  {/* PHYSICAL CONSOLE */}

  <div className="console-controls">

    <button
      className="console-action create-console-btn"
      onClick={() => setShowCreateRift(true)}
    >
      <span>+</span>
      CREATE RIFT
    </button>

    <button
      className="console-action join-console-btn"
      onClick={() => setShowJoinRift(true)}
    >
      <span>↪</span>
      JOIN RIFT
    </button>

  </div>

</div>

        </section>


        {/* ================= RIGHT COLUMN ================= */}

       <section className="dashboard-right">
  <div className="dashboard-card history-card">

    <div className="card-title history-title">
      <span className="cyan-icon">↻</span>
      MATCH HISTORY
    </div>

    <div className="history-divider"></div>

    {matchHistory.length === 0 ? (
      <div className="empty-history">
        No completed Rifts yet.
      </div>
    ) : (
      matchHistory.slice(0,5).map((match) => (
        <div
          className={`match-item ${match.won ? "victory-match" : "defeat-match"}`}
          key={match.rift_id}
        >
          <div className="match-status"></div>

          <div className="match-info">
            <strong>
              vs. {match.opponents || "No opponents"}
            </strong>

            <span>
              {new Date(match.finished_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </span>

            <span>
              Room: {match.room_code}
            </span>
          </div>

          <strong className={match.won ? "lp-positive" : "lp-negative"}>
            {match.score} PTS
          </strong>
        </div>
      ))
    )}

    <button className="view-history" onClick={() => setShowFullHistory(true)}>
      VIEW ALL HISTORY
    </button>

  </div>
</section>
      </main>

      {showProfile && (
  <>
    <div
      className="profile-backdrop"
      onClick={() => setShowProfile(false)}
    />

    <div className="rifter-profile-card">
      <button
        className="profile-close"
        onClick={() => setShowProfile(false)}
      >
        ×
      </button>

      <div className="rifter-profile-logo">
        <img src={coderiftLogo} alt="CodeRift" />
      </div>

      <div className="rifter-avatar-large">
        {user?.username?.charAt(0)?.toUpperCase() || "N"}
      </div>

      <h2>{user?.username || "Rifter"}</h2>
      <span className="rifter-tag">RIFTER</span>

      <div className="rifter-details">
        <div>
          <span>EMAIL</span>
          <strong>{user?.email || "Not available"}</strong>
        </div>

        <div>
          <span>RIFTS WON</span>
          <strong>{stats?.riftsWon ?? 0}</strong>
        </div>

        <div>
          <span>WIN RATE</span>
          <strong>{stats?.winRate ?? 0}%</strong>
        </div>
      </div>

      <button
        className="rifter-logout"
        onClick={handleLogout}
      >
        LOG OUT
      </button>
    </div>
  </>
)}
      {showCreateRift && (
        <CreateRift
          onClose={() => setShowCreateRift(false)}
          user = {user}
        />
      )}

      {showJoinRift && (
        <JoinRift
          onClose={() => setShowJoinRift(false)}
          user = {user}
        />
      )}

      {showFullHistory && (
        <MatchHistoryModal
          matchHistory={matchHistory}
          onClose={() => setShowFullHistory(false)}
        />
      )}

    </div>
  );
}

export default Dashboard;