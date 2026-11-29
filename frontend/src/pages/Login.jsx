
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";

function Login({ onClose, onSwitchSignup }) {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [screen, setScreen] = useState("login");
  const [loading, setLoading] = useState(false);

  const [resetEmail, setResetEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resendCountdown, setResendCountdown] = useState(0);

  // INLINE MESSAGE STATE
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const clearMessage = () => {
    setMessage("");
    setMessageType("");
  };

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // RESEND COUNTDOWN
  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = setTimeout(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    clearMessage();
  };

  // NORMAL LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();
    clearMessage();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Login failed. Please try again.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      onClose();
      navigate("/dashboard");

    } catch (error) {
      console.error("Login error:", error);
      showMessage("Unable to connect to the server. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  // SEND PASSWORD RESET OTP
  const handleSendResetOTP = async (e) => {
    e.preventDefault();
    clearMessage();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password/send-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: resetEmail,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Unable to send OTP.");
        return;
      }

      setScreen("reset");
      setResendCountdown(30);

      showMessage(
        "Password reset OTP sent! Check your email.",
        "success"
      );

    } catch (error) {
      console.error("Password reset OTP error:", error);
      showMessage("Unable to send OTP. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  // RESEND PASSWORD RESET OTP
  const handleResendOTP = async () => {
    if (resendCountdown > 0 || loading) return;

    clearMessage();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password/send-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: resetEmail,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Unable to resend OTP.");
        return;
      }

      setOtp("");
      setResendCountdown(30);

      showMessage("New OTP sent successfully!", "success");

    } catch (error) {
      console.error("Resend OTP error:", error);
      showMessage("Unable to resend OTP. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP AND RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessage();

    if (newPassword !== confirmPassword) {
      showMessage("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      showMessage("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: resetEmail,
            otp,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Password reset failed.");
        return;
      }

      setScreen("login");

      setFormData({
        email: resetEmail,
        password: "",
      });

      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setResendCountdown(0);

      showMessage(
        "Password reset successfully! Please login.",
        "success"
      );

    } catch (error) {
      console.error("Password reset error:", error);
      showMessage("Unable to reset password. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  // REUSABLE INLINE MESSAGE
  const renderMessage = () => {
    if (!message) return null;

    return (
      <div className={`auth-message ${messageType}`}>
        <span className="auth-message-icon">
          {messageType === "success" ? "✓" : "!"}
        </span>

        <p>{message}</p>
      </div>
    );
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div
        className="auth-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="auth-close" onClick={onClose}>
          ×
        </button>

        {/* LOGO */}
        <div className="auth-logo">
          <img src={coderiftLogo} alt="CodeRift" />
        </div>

        {/* LOGIN SCREEN */}
        {screen === "login" && (
          <>
            <div className="auth-heading">
              <span>WELCOME BACK</span>

              <h2>
                ENTER THE
                <br />
                <strong>RIFT.</strong>
              </h2>

              <p>
                Sign in and get back to the arena.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>EMAIL</label>

                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>PASSWORD</label>

                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              <div className="forgot-password">
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(formData.email);
                    clearMessage();
                    setScreen("forgot");
                  }}
                >
                  Forgot password?
                </button>
              </div>

              {renderMessage()}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "LOGGING IN..." : "LOGIN"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-switch">
              Don't have an account?

              <button
                onClick={() => {
                  clearMessage();
                  onSwitchSignup();
                }}
              >
                Sign Up
              </button>
            </div>
          </>
        )}

        {/* FORGOT PASSWORD SCREEN */}
        {screen === "forgot" && (
          <>
            <div className="auth-heading">
              <span>ACCOUNT RECOVERY</span>

              <h2>
                FORGOT YOUR
                <br />
                <strong>PASSWORD?</strong>
              </h2>

              <p>
                Enter your registered email address.
                We'll send you a verification code.
              </p>
            </div>

            <form onSubmit={handleSendResetOTP}>
              <div className="form-group">
                <label>EMAIL ADDRESS</label>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={resetEmail}
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    clearMessage();
                  }}
                  required
                  disabled={loading}
                />
              </div>

              {renderMessage()}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? "SENDING OTP..." : "SEND OTP"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-switch">
              Remember your password?

              <button
                onClick={() => {
                  clearMessage();
                  setScreen("login");
                }}
              >
                Back to Login
              </button>
            </div>
          </>
        )}

        {/* OTP AND NEW PASSWORD SCREEN */}
        {screen === "reset" && (
          <>
            <div className="auth-heading">
              <span>RESET PASSWORD</span>

              <h2>
                VERIFY AND
                <br />
                <strong>RESET.</strong>
              </h2>

              <p>
                Enter the OTP sent to
                <br />
                {resetEmail}
              </p>
            </div>

            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <label>ENTER OTP</label>

                <input
                  type="text"
                  placeholder="6-digit OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    );
                    clearMessage();
                  }}
                  inputMode="numeric"
                  maxLength={6}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>NEW PASSWORD</label>

                <div className="password-wrapper">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="Create new password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      clearMessage();
                    }}
                    minLength={6}
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowNewPassword(!showNewPassword)
                    }
                  >
                    {showNewPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>CONFIRM PASSWORD</label>

                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearMessage();
                  }}
                  minLength={6}
                  required
                  disabled={loading}
                />
              </div>

              {renderMessage()}

              <button
                className="auth-submit"
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "RESETTING..." : "RESET PASSWORD"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-switch">
              Didn't receive the code?

              <button
                type="button"
                onClick={handleResendOTP}
                disabled={resendCountdown > 0 || loading}
              >
                {loading
                  ? "PLEASE WAIT..."
                  : resendCountdown > 0
                  ? `Resend OTP in ${resendCountdown}s`
                  : "Resend OTP"}
              </button>
            </div>

            <div className="auth-switch">
              <button
                type="button"
                onClick={() => {
                  setScreen("forgot");
                  setOtp("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setResendCountdown(0);
                  clearMessage();
                }}
              >
                Go Back
              </button>
            </div>
          </>
        )}

        {/* FOOTER */}
        <div className="auth-footer">
          <span>2–4 PLAYERS</span>
          <span>REAL-TIME</span>
          <span>CODE. CLASH. WIN.</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
