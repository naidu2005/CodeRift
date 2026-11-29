
import "./RoundTransition.css";

function RoundTransition({
  nextRound,
  roundCountdown,
  previousRoundResults = []
}) {
  const messages = [
    "✓ Previous round completed",
    "✓ Updating leaderboard",
    "› Loading next question...",
    "› Preparing coding environment..."
  ];

  return (
    <div className="transition-screen">
      <div className="transition-window">

        <div className="terminal-topbar">
          <div className="terminal-brand">
            <span className="terminal-symbol">CR</span>
            <span>CODERIFT TERMINAL</span>
          </div>
          <span className="terminal-status">SYSTEM ACTIVE</span>
        </div>

        <div className="terminal-content">

          <div className="terminal-heading">
            <span className="terminal-label">MULTIPLAYER SESSION</span>
            <h1>
              PREPARING
              <br />
              <span>NEXT CHALLENGE</span>
            </h1>
            <p>Round {String(nextRound).padStart(2, "0")} / 03</p>
          </div>

          <div className="terminal-screen">
            <div className="terminal-screen-header">
              <span>root@coderift:~</span>
              <span>SESSION STATUS</span>
            </div>

            <div className="terminal-lines">
              {messages.map((message, index) => (
                <div className="terminal-line" key={index}>
                  <span>{message}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="transition-footer">
            <div className="transition-progress">
              <div className="transition-progress-fill" />
            </div>

            <div className="transition-info">
              <span>LOADING NEXT CHALLENGE</span>
              <span>
                {roundCountdown !== null
                  ? `STARTING IN ${roundCountdown}`
                  : "PLEASE WAIT..."}
              </span>
            </div>
          </div>

          <div className="previous-results">
            <div className="results-heading">
              <span>PREVIOUS ROUND RESULTS</span>
              <span>ROUND {Math.max(1, nextRound - 1)}</span>
            </div>

            {previousRoundResults.length === 0 ? (
              <p className="results-empty">Waiting for round results...</p>
            ) : (
              <div className="results-list">
                {previousRoundResults.map((player) => (
                  <div className="result-row" key={player.user_id}>
                    <span className="result-player">
                      {player.username}
                    </span>

                    <span className="result-score">
                      {player.verdict === "Accepted"
                        ? "Accepted"
                        : "Not solved"}
                      {" · "}
                      +{player.score} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        <div className="terminal-bottom">
          CODERIFT // COMPETITIVE PROGRAMMING ARENA
        </div>

      </div>
    </div>
  );
}

export default RoundTransition;
