
import { useNavigate } from "react-router-dom";
import "./not-found.css";

function NotFound() {
  const navigate = useNavigate();

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const handleReturn = () => {
    navigate(isLoggedIn ? "/dashboard" : "/", { replace: true });
  };

  return (
    <div className="not-found-page">
      <div className="rift-grid"></div>

      <div className="rift-orb orb-one"></div>
      <div className="rift-orb orb-two"></div>
      <div className="rift-orb orb-three"></div>
      <div className="rift-orb orb-four"></div>
      <div className="rift-orb orb-five"></div>

      <main className="not-found-content">
        <div className="error-tag">
          <span className="error-dot"></span>
          SYSTEM ERROR // 404
        </div>

        <div className="error-number">
          <span className="error-glitch" data-text="404">404</span>
        </div>

        <div className="rift-divider">
          <span></span>
          <div className="rift-symbol">&lt;/&gt;</div>
          <span></span>
        </div>

        <h1>RIFT NOT FOUND</h1>

        <p className="error-description">
          Looks like you've entered an uncharted rift.
          <br />
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="error-coordinates">
          <span>ERROR CODE: 404</span>
          <span>STATUS: LOST IN THE RIFT</span>
        </div>

        <button className="return-button" onClick={handleReturn}>
          <span>←</span>
          {isLoggedIn ? "BACK TO DASHBOARD" : "RETURN HOME"}
        </button>

        <div className="error-footer">
          CODERIFT <span>•</span> BREAK THE LIMITS. NOT THE FLOW.
        </div>
      </main>
    </div>
  );
}

export default NotFound;
