import "./matchhistorymodal.css";

function MatchHistoryModal({ matchHistory, onClose }) {
  return (
    <div className="history-overlay" onClick={onClose}>
      <div
        className="history-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="history-modal-header">
          <div>
            <h2>MATCH HISTORY</h2>
            <span>YOUR PREVIOUS RIFTS (UP TO 50)</span>
          </div>

          <button
            className="history-close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="history-modal-content">
          {matchHistory.length === 0 ? (
            <div className="empty-history">
              No completed Rifts yet.
            </div>
          ) : (
            matchHistory.map((match) => (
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
                    {new Date(match.finished_at).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      }
                    )}
                  </span>

                  <span>RIFT ID: {match.room_code}</span>
                </div>

                <strong
                  className={match.won ? "lp-positive" : "lp-negative"}
                >
                  {match.score} PTS
                </strong>
              </div>
            ))
          )}
        </div>

        <div className="history-modal-footer">
          {matchHistory.length} COMPLETED RIFTS
        </div>
      </div>
    </div>
  );
}

export default MatchHistoryModal;