import "./landing.css";
import { useState } from "react";
import Signup from "./Signup";
import Login from "./Login";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
function Landing() {
    const [authMode, setAuthMode] = useState(null);
    console.log("authMode:", authMode);
  return (

    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <img src={coderiftLogo} alt="CodeRift" />
        </div>

        <div className="nav-links">
          <a href="#how-it-works">How It Works</a>
          <a href="#features">Features</a>
          <button className="login-btn" onClick={() => setAuthMode("Login")}>
            Login
          </button>
          <button className="signup-btn" onClick={() => setAuthMode("Signup")}>
            Sign Up
          </button>
        </div>
      </nav>

      {/* Hero */}
      <main>
        <section className="hero">
          <div className="hero-background-grid"></div>
          <div className="hero-glow glow-one"></div>
          <div className="hero-glow glow-two"></div>

          <div className="hero-content">
            <div className="status-badge">
              <span className="status-dot"></span>
              REAL-TIME CODING BATTLES
            </div>

            <h1>
              ENTER.
              <br />
              <span>CODE.</span>
              <br />
              CLASH.
            </h1>

            <p className="hero-description">
              A real-time multiplayer coding arena where you race your
              friends, solve programming challenges, and fight for the top
              of the leaderboard.
            </p>

            <div className="hero-actions">
              <button className="primary-btn" onClick={() => setAuthMode("Signup")}>
                SIGN UP
                <span>→</span>
              </button>

              <button className="secondary-btn" onClick={() => setAuthMode("Login")}>
                LOGIN
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <strong>2–4</strong>
                <span>PLAYERS</span>
              </div>

              <div className="stat-divider"></div>

              <div>
                <strong>REAL-TIME</strong>
                <span>MULTIPLAYER</span>
              </div>

              <div className="stat-divider"></div>

              <div>
                <strong>∞</strong>
                <span>REMATCHES</span>
              </div>
            </div>
          </div>

          {/* Coding Arena Preview */}
          <div className="arena-wrapper">
            <div className="arena-card">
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

              <div className="arena-body">
                <div className="problem-panel">
                  <div className="panel-label">
                    PROBLEM
                  </div>

                  <h3>Two Sum</h3>

                  <p>
                    Given an array of integers, return indices
                    of the two numbers that add up to a target.
                  </p>

                  <div className="code-example">
                    <span>Input</span>
                    <code>[2, 7, 11, 15], 9</code>

                    <span>Output</span>
                    <code>[0, 1]</code>
                  </div>
                </div>

                <div className="editor-panel">
                  <div className="editor-header">
                    <span>solution.js</span>
                    <span className="language">JS</span>
                  </div>

                  <div className="code">
                    <div>
                      <span className="line-number">01</span>
                      <span className="purple">function</span>{" "}
                      <span className="cyan">twoSum</span>
                      (nums, target) {"{"}
                    </div>

                    <div>
                      <span className="line-number">02</span>
                      &nbsp;&nbsp;<span className="purple">const</span>{" "}
                      map = <span className="purple">new</span>{" "}
                      Map();
                    </div>

                    <div>
                      <span className="line-number">03</span>
                    </div>

                    <div>
                      <span className="line-number">04</span>
                      &nbsp;&nbsp;<span className="purple">for</span>{" "}
                      (<span className="purple">let</span> i = 0;
                    </div>

                    <div>
                      <span className="line-number">05</span>
                      &nbsp;&nbsp;&nbsp;&nbsp; i &lt; nums.length;
                      i++) {"{"}
                    </div>

                    <div>
                      <span className="line-number">06</span>
                      &nbsp;&nbsp;&nbsp;&nbsp;{" "}
                      <span className="comment">
                        // find complement
                      </span>
                    </div>

                    <div>
                      <span className="line-number">07</span>
                      &nbsp;&nbsp;{"}"}
                    </div>

                    <div>
                      <span className="line-number">08</span>
                      {"}"}
                    </div>

                    <div className="cursor"></div>
                  </div>
                </div>
              </div>

              <div className="arena-bottom">
                <div className="players">
                  <div className="player">
                    <span className="player-dot purple-dot"></span>
                    NAIDU
                    <strong>170</strong>
                  </div>

                  <div className="player">
                    <span className="player-dot cyan-dot"></span>
                    AKASH
                    <strong>145</strong>
                  </div>

                  <div className="player">
                    <span className="player-dot gray-dot"></span>
                    MURTHY
                    <strong>120</strong>
                  </div>
                </div>

                <button className="submit-preview">
                  SUBMIT →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="section how-section" id="how-it-works">
          <div className="section-heading">
            <span>01 / THE RIFT</span>
            <h2>HOW IT WORKS</h2>
            <p>
              Simple rules. One goal. Beat everyone else.
            </p>
          </div>

          <div className="steps">
            <div className="step">
              <div className="step-number">01</div>
              <div className="step-line"></div>
              <h3>CREATE</h3>
              <p>
                Create a Rift and invite your friends into
                the arena.
              </p>
            </div>

            <div className="step">
              <div className="step-number">02</div>
              <div className="step-line"></div>
              <h3>JOIN</h3>
              <p>
                Enter the room and get ready for the
                challenge.
              </p>
            </div>

            <div className="step">
              <div className="step-number">03</div>
              <div className="step-line"></div>
              <h3>CODE</h3>
              <p>
                Solve the same programming problem against
                the clock.
              </p>
            </div>

            <div className="step">
              <div className="step-number">04</div>
              <div className="step-line"></div>
              <h3>CLASH</h3>
              <p>
                Earn points for correctness, speed and
                efficiency.
              </p>
            </div>
          </div>
        </section>

        {/* Competition Section */}
        <section className="competition-section">
          <div className="competition-content">
            <span>02 / COMPETITION</span>

            <h2>
              NOT JUST
              <br />
              <span>CODING.</span>
              <br />
              A COMPETITION.
            </h2>

            <p>
              Everyone gets the same challenge. Everyone gets
              the same clock. Only one player takes the top
              spot.
            </p>
          </div>

          <div className="leaderboard-card">
            <div className="leaderboard-header">
              <span>RIFT #7K2P</span>
              <span>FINAL</span>
            </div>

            <div className="leaderboard-row first">
              <span className="rank">01</span>
              <span className="medal">◆</span>
              <span className="name">AKASH</span>
              <strong>640</strong>
            </div>

            <div className="leaderboard-row">
              <span className="rank">02</span>
              <span className="medal">◇</span>
              <span className="name">NAIDU</span>
              <strong>605</strong>
            </div>

            <div className="leaderboard-row">
              <span className="rank">03</span>
              <span className="medal">◇</span>
              <span className="name">MURTHY</span>
              <strong>395</strong>
            </div>

            <div className="leaderboard-row">
              <span className="rank">04</span>
              <span className="medal">◇</span>
              <span className="name">RAHUL</span>
              <strong>170</strong>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="section features-section" id="features">
          <div className="section-heading">
            <span>03 / FEATURES</span>
            <h2>BUILT FOR THE CLASH</h2>
            <p>
              Everything you need to turn coding into a
              competition.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card large">
              <div className="feature-icon">01</div>
              <h3>REAL-TIME MULTIPLAYER</h3>
              <p>
                Race against 2–4 players in the same Rift,
                synchronized in real time.
              </p>
              <div className="feature-decoration">
                ● ● ● ●
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-icon">02</div>
              <h3>LIVE CODING</h3>
              <p>
                Write, run and submit your solution directly
                inside the arena.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">03</div>
              <h3>SMART SCORING</h3>
              <p>
                Correctness, speed and efficiency determine
                your score.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">04</div>
              <h3>MULTIPLE ROUNDS</h3>
              <p>
                One match. Multiple problems. One final
                winner.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">05</div>
              <h3>INSTANT RESULTS</h3>
              <p>
                Get your verdict and leaderboard position
                immediately.
              </p>
            </div>

            <div className="feature-card large">
              <div className="feature-icon">06</div>
              <h3>REMATCH</h3>
              <p>
                Finished? Don't leave. Challenge your friends
                again instantly.
              </p>
              <div className="rematch-text">
                AGAIN? →
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="stats-section">
          <div className="big-stat">
            <strong>2–4</strong>
            <span>PLAYERS PER RIFT</span>
          </div>

          <div className="big-stat">
            <strong>3 MIN</strong>
            <span>ROUND TIMER</span>
          </div>

          <div className="big-stat">
            <strong>∞</strong>
            <span>REMATCHES</span>
          </div>

          <div className="big-stat">
            <strong>1</strong>
            <span>WINNER</span>
          </div>
        </section>

        {/* CTA */}
        <section className="cta-section">
          <div className="cta-glow"></div>

          <span>READY?</span>

          <h2>
            ENTER THE
            <br />
            <strong>RIFT.</strong>
          </h2>

          <p>
            Grab your friends. Pick a problem. Start the
            clock.
          </p>

          <button className="cta-button" onClick={() => setAuthMode("Signup")}>
            CREATE YOUR ACCOUNT →
          </button>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div>
<div className="logo">
  <img src={coderiftLogo} alt="CodeRift" />
</div>

          <p>ENTER. CODE. CLASH.</p>
        </div>

        <div className="footer-links">
          <div>
            <span>PRODUCT</span>
            <a href="#how-it-works">How It Works</a>
            <a href="#features">Features</a>
          </div>

          <div>
            <span>ACCOUNT</span>
            <button onClick={() => setAuthMode("Login")}>Login</button>
            <button onClick={() => setAuthMode("Signup")}>Sign Up</button>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 CodeRift. Built for people who like to code
          under pressure.
        </div>
      </footer>
            {/* Authentication Modal */}

      {authMode === "Signup" && (
        <Signup
          onClose={() => setAuthMode(null)}
          onSwitchLogin={() => setAuthMode("Login")}
        />
      )}

      {authMode === "Login" && (
        <Login
          onClose={() => setAuthMode(null)}
          onSwitchSignup={() => setAuthMode("Signup")}
        />
      )}
    </div>
  );
}

export default Landing;

