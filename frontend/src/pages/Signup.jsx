
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import coderiftLogo from "../assets/coderift_logo-removebg-preview.png";
import { API_URL } from "../config.js";
function Signup({ onClose, onSwitchLogin }) {
    const [showPassword, setShowPassword] = useState(false);
    const [otpStep, setOtpStep] = useState(false);
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resendCountdown, setResendCountdown] = useState(0);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });

    // OTP resend countdown
    useEffect(() => {
        if (!otpStep || resendCountdown <= 0) return;

        const timer = setTimeout(() => {
            setResendCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [otpStep, resendCountdown]);

    const showMessage = (text, type = "error") => {
        setMessage(text);
        setMessageType(type);
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });

        setMessage("");
    };

    // Send OTP
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/send-otp`,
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
                showMessage(data.message || "Unable to send OTP.");
                return;
            }

            setOtpStep(true);
            setResendCountdown(30);
            showMessage("OTP sent successfully! Check your email.", "success");

        } catch (error) {
            console.error("Send OTP error:", error);
            showMessage("Unable to send OTP. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResendOTP = async () => {
        if (resendCountdown > 0 || loading) return;

        setMessage("");

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/send-otp`,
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
                showMessage(data.message || "Unable to resend OTP.");
                return;
            }

            setOtp("");
            setResendCountdown(30);
            showMessage("A new OTP has been sent to your email.", "success");

        } catch (error) {
            console.error("Resend OTP error:", error);
            showMessage("Unable to resend OTP. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    // Verify OTP
    const handleVerifyOTP = async (e) => {
        e.preventDefault();

        setMessage("");

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/verify-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: formData.email,
                        otp,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                showMessage(data.message || "OTP verification failed.");
                return;
            }

            // Save user and JWT token
            localStorage.setItem("user", JSON.stringify(data.user));
            localStorage.setItem("token", data.token);

            onClose();
            navigate("/dashboard");

        } catch (error) {
            console.error("OTP verification error:", error);
            showMessage("Unable to verify OTP. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-overlay" onClick={onClose}>
            <div
                className="auth-card"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="auth-close"
                    onClick={onClose}
                >
                    ×
                </button>

                {/* LOGO */}
                <div className="auth-logo">
                    <img src={coderiftLogo} alt="CodeRift" />
                </div>

                {!otpStep ? (
                    <>
                        <div className="auth-heading">
                            <span>JOIN THE ARENA</span>

                            <h2>
                                CREATE YOUR
                                <br />
                                <strong>ACCOUNT.</strong>
                            </h2>

                            <p>
                                Create your account and get ready to
                                challenge your friends.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>USERNAME</label>

                                <input
                                    type="text"
                                    name="username"
                                    placeholder="Choose a username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                    minLength={3}
                                    maxLength={20}
                                    disabled={loading}
                                />
                            </div>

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
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        minLength={6}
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

                            {/* INLINE MESSAGE */}
                            {message && (
                                <div className={`auth-message ${messageType}`}>
                                    <span className="auth-message-icon">
                                        {messageType === "success" ? "✓" : "!"}
                                    </span>
                                    <p>{message}</p>
                                </div>
                            )}

                            <button
                                className="auth-submit"
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? "SENDING OTP..." : "CREATE ACCOUNT"}
                                {!loading && <span>→</span>}
                            </button>
                        </form>

                        <div className="auth-switch">
                            Already have an account?

                            <button onClick={onSwitchLogin}>
                                Login
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="auth-heading">
                            <span>EMAIL VERIFICATION</span>

                            <h2>
                                VERIFY YOUR
                                <br />
                                <strong>EMAIL.</strong>
                            </h2>

                            <p>
                                We've sent a 6-digit verification code to
                                <br />
                                {formData.email}
                            </p>
                        </div>

                        <form onSubmit={handleVerifyOTP}>
                            <div className="form-group">
                                <label>ENTER OTP</label>

                                <input
                                    type="text"
                                    placeholder="6-digit OTP"
                                    value={otp}
                                    onChange={(e) => {
                                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                                        setMessage("");
                                    }}
                                    inputMode="numeric"
                                    maxLength={6}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            {/* INLINE MESSAGE */}
                            {message && (
                                <div className={`auth-message ${messageType}`}>
                                    <span className="auth-message-icon">
                                        {messageType === "success" ? "✓" : "!"}
                                    </span>
                                    <p>{message}</p>
                                </div>
                            )}

                            <button
                                className="auth-submit"
                                type="submit"
                                disabled={loading || otp.length !== 6}
                            >
                                {loading ? "VERIFYING..." : "VERIFY EMAIL"}
                                {!loading && <span>→</span>}
                            </button>
                        </form>

                        {/* RESEND OTP */}
                        <div className="auth-switch">
                            Didn't receive the code?

                            <button
                                type="button"
                                onClick={handleResendOTP}
                                disabled={resendCountdown > 0 || loading}
                            >
                                {loading
                                    ? "Please wait..."
                                    : resendCountdown > 0
                                        ? `Resend OTP in ${resendCountdown}s`
                                        : "Resend OTP"}
                            </button>
                        </div>

                        <div className="auth-switch">
                            Wrong email?

                            <button
                                type="button"
                                onClick={() => {
                                    setOtpStep(false);
                                    setOtp("");
                                    setResendCountdown(0);
                                    setMessage("");
                                }}
                            >
                                Go Back
                            </button>
                        </div>
                    </>
                )}

                <div className="auth-footer">
                    <span>2–4 PLAYERS</span>
                    <span>REAL-TIME</span>
                    <span>CODE. CLASH. WIN.</span>
                </div>
            </div>
        </div>
    );
}

export default Signup;
