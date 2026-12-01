const jwt = require("jsonwebtoken");
const { pool } = require("../config/database");
const bcrypt = require("bcrypt");
const transporter = require("../config/email");
const { generateOTP, hashOTP } = require("../utils/otp");
const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Username, email and password are required",
            });
        }

        const result = await pool.query(
            `INSERT INTO profiles (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
            [username, email, hashedPassword]
        );

        res.status(201).json({
            message: "Account created successfully",
            user: result.rows[0],
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};


const sendOTP = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "Username, email and password are required",
            });
        }

        if (username.trim().length < 3 || username.trim().length > 20) {
            return res.status(400).json({
                message: "Username must be between 3 and 20 characters",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check if email is already registered
        const existingUser = await pool.query(
            "SELECT id FROM profiles WHERE LOWER(email) = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email is already registered",
            });
        }

        // Check if username is already registered
        const existingUsername = await pool.query(
            `SELECT id FROM profiles WHERE LOWER(username) = LOWER($1)`,
            [username.trim()]
        );

        if (existingUsername.rows.length > 0) {
            return res.status(409).json({
                message: "Username is already taken. Please choose another.",
            });
        }

        // Check whether email is already registered
        // Check whether username is already taken

        // Enforce 30-second resend cooldown
        const pendingOTP = await pool.query(
            `SELECT
     EXTRACT(EPOCH FROM (
       last_sent_at + INTERVAL '30 seconds' - NOW()
     ))::INTEGER AS seconds_remaining
   FROM pending_email_verifications
   WHERE email = $1
   AND last_sent_at > NOW() - INTERVAL '30 seconds'`,
            [normalizedEmail]
        );

        if (pendingOTP.rows.length > 0) {
            return res.status(429).json({
                message: `Please wait ${pendingOTP.rows[0].seconds_remaining} seconds before requesting another OTP.`,
            });
        }

        // Generate OTP and hash it
        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Store temporary verification details
        await pool.query(
            `INSERT INTO pending_email_verifications
       (email, username, password_hash, otp_hash, expires_at, attempts, last_sent_at)
       VALUES ($1, $2, $3, $4, NOW() + INTERVAL '5 minutes', 0, NOW())
       ON CONFLICT (email)
       DO UPDATE SET
         username = EXCLUDED.username,
         password_hash = EXCLUDED.password_hash,
         otp_hash = EXCLUDED.otp_hash,
         expires_at = EXCLUDED.expires_at,
         attempts = 0,
         last_sent_at = NOW()`,
            [normalizedEmail, username.trim(), hashedPassword, otpHash]
        );

        // Send OTP email
        await transporter.sendMail({
            from: `"CodeRift" <${process.env.EMAIL_USER}>`,
            to: normalizedEmail,
            subject: "Your CodeRift Verification Code",
            text: `Your CodeRift verification OTP is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
            html: `
        <div style="font-family: Arial; padding: 25px;">
          <h2>Welcome to CodeRift!</h2>
          <p>Use the following OTP to verify your email address:</p>
          <h1 style="letter-spacing: 8px; color: #9d5cff;">
            ${otp}
          </h1>
          <p>This code expires in 5 minutes.</p>
          <p>Do not share this code with anyone.</p>
        </div>
      `,
        });



        return res.status(200).json({
            message: "Verification OTP sent successfully",
        });



    } catch (error) {
        console.error("Send OTP error:", error);

        return res.status(500).json({
            message: "Unable to send verification email",
        });
    }
};


const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await pool.query(
            `SELECT * FROM pending_email_verifications
       WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "No pending verification found",
            });
        }

        const pending = result.rows[0];

        if (new Date(pending.expires_at) < new Date()) {
            await pool.query(
                "DELETE FROM pending_email_verifications WHERE email = $1",
                [normalizedEmail]
            );

            return res.status(400).json({
                message: "OTP has expired. Please request a new one.",
            });
        }

        if (pending.attempts >= 5) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP.",
            });
        }

        const submittedHash = hashOTP(String(otp.trim()));

        if (submittedHash !== pending.otp_hash) {
            await pool.query(
                `UPDATE pending_email_verifications
         SET attempts = attempts + 1
         WHERE email = $1`,
                [normalizedEmail]
            );

            return res.status(400).json({
                message: "Invalid OTP",
            });
        }
        const usernameCheck = await pool.query(
            `SELECT id FROM profiles
   WHERE LOWER(username) = LOWER($1)`,
            [pending.username]
        );

        if (usernameCheck.rows.length > 0) {
            return res.status(409).json({
                message: "Username is already taken. Please request a new OTP with another username.",
            });
        }



        // Create account only after successful verification
        const userResult = await pool.query(
            `INSERT INTO profiles (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
            [
                pending.username,
                normalizedEmail,
                pending.password_hash,
            ]
        );
        // Generate JWT token after successful verification
        const user = userResult.rows[0];

        const token = jwt.sign(
            {
                id: user.id,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            }
        );

        await pool.query(
            "DELETE FROM pending_email_verifications WHERE email = $1",
            [normalizedEmail]
        );

        return res.status(201).json({
            message: "Email verified and account created successfully",
            token,
            user,
        });

    } catch (error) {
        console.error("Verify OTP error:", error);

        return res.status(500).json({
            message: "Unable to verify OTP",
        });
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        const result = await pool.query(
            `SELECT id, username, email, password
       FROM profiles
       WHERE email = $1`,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            message: "Internal server error",
        });
    }
};

const sendPasswordResetOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check whether the account exists
        const userResult = await pool.query(
            `SELECT id FROM profiles WHERE LOWER(email) = $1`,
            [normalizedEmail]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({
                message: "No account found with this email.",
            });
        }

        // Enforce 30-second resend cooldown
        const existingOTP = await pool.query(
            `SELECT
        EXTRACT(EPOCH FROM (
          last_sent_at + INTERVAL '30 seconds' - NOW()
        ))::INTEGER AS seconds_remaining
       FROM password_reset_otps
       WHERE email = $1
       AND last_sent_at > NOW() - INTERVAL '30 seconds'`,
            [normalizedEmail]
        );

        if (existingOTP.rows.length > 0) {
            return res.status(429).json({
                message: `Please wait ${existingOTP.rows[0].seconds_remaining} seconds before requesting another OTP.`,
            });
        }

        // Generate and hash OTP
        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        // Store OTP
        await pool.query(
            `INSERT INTO password_reset_otps
       (email, otp_hash, expires_at, attempts, last_sent_at)
       VALUES ($1, $2, NOW() + INTERVAL '5 minutes', 0, NOW())
       ON CONFLICT (email)
       DO UPDATE SET
         otp_hash = EXCLUDED.otp_hash,
         expires_at = EXCLUDED.expires_at,
         attempts = 0,
         last_sent_at = NOW()`,
            [normalizedEmail, otpHash]
        );

        // Send OTP email
await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: normalizedEmail,
    subject: "CodeRift Password Reset OTP",
    text: `Your CodeRift password reset OTP is ${otp}. It expires in 5 minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>CodeRift Password Reset</h2>
        <p>Your password reset OTP is:</p>
        <h1 style="letter-spacing: 6px;">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
        <p>Do not share this code with anyone.</p>
      </div>
    `,
});

        return res.status(200).json({
            message: "Password reset OTP sent successfully.",
        });

    } catch (error) {
        console.error("Send password reset OTP error:", error);

        return res.status(500).json({
            message: "Unable to send password reset OTP.",
        });
    }
};

const verifyPasswordResetOTP = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: "Email, OTP and new password are required",
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters long",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find pending reset OTP
        const result = await pool.query(
            `SELECT * FROM password_reset_otps WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: "No pending password reset found. Request a new OTP.",
            });
        }

        const pending = result.rows[0];

        // Check expiry
        if (new Date(pending.expires_at) < new Date()) {
            await pool.query(
                `DELETE FROM password_reset_otps WHERE email = $1`,
                [normalizedEmail]
            );

            return res.status(400).json({
                message: "OTP has expired. Request a new one.",
            });
        }

        // Check attempts
        if (pending.attempts >= 5) {
            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP.",
            });
        }

        // Verify OTP
        const submittedHash = hashOTP(String(otp).trim());

        if (submittedHash !== pending.otp_hash) {
            await pool.query(
                `UPDATE password_reset_otps
         SET attempts = attempts + 1
         WHERE email = $1`,
                [normalizedEmail]
            );

            return res.status(400).json({
                message: "Invalid OTP",
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update account password
        const updateResult = await pool.query(
            `UPDATE profiles
       SET password = $1
       WHERE LOWER(email) = $2
       RETURNING id`,
            [hashedPassword, normalizedEmail]
        );

        if (updateResult.rows.length === 0) {
            return res.status(404).json({
                message: "Account not found",
            });
        }

        // Delete used OTP
        await pool.query(
            `DELETE FROM password_reset_otps WHERE email = $1`,
            [normalizedEmail]
        );

        return res.status(200).json({
            message: "Password reset successfully. You can now log in.",
        });

    } catch (error) {
        console.error("Verify password reset OTP error:", error);

        return res.status(500).json({
            message: "Unable to reset password",
        });
    }
};

module.exports = {
    registerUser, loginUser, sendOTP, verifyOTP, sendPasswordResetOTP, verifyPasswordResetOTP
}
