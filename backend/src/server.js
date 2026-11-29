const express = require("express");
const cors = require("cors");
const { setIO } = require("./socket");
const { pool } = require("./config/database");
require("dotenv").config();


const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const { testDatabaseConnection } = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const riftRoutes = require("./routes/riftRoutes");
const codeRoutes = require("./routes/codeRoutes");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
  },
});
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.user = {
      id: decoded.id,
    };

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});
setIO(io);
const allowedOrigins = [
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
}));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/rift", riftRoutes);
app.use("/api/code", codeRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "CodeRift backend is running",
  });
});

// Handle unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    code: "API_NOT_FOUND",
    message: "API endpoint not found.",
  });
});


io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join-rift", async (roomCode) => {
    try {
      const result = await pool.query(
        `SELECT rp.user_id
         FROM rift_players rp
         JOIN rifts r ON r.id = rp.rift_id
         WHERE r.room_code = $1
         AND rp.user_id = $2`,
        [roomCode.toUpperCase(), socket.user.id]
      );

      if (result.rows.length === 0) {
        socket.emit("rift-error", {
          message: "You are not a member of this Rift.",
        });
        return;
      }

      socket.join(roomCode.toUpperCase());

      console.log(
        `User ${socket.user.id} joined Rift ${roomCode}`
      );

    } catch (error) {
      console.error("Socket join error:", error);

      socket.emit("rift-error", {
        message: "Unable to join Rift.",
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
  console.log(`🚀 CodeRift backend running on port ${PORT}`);

  await testDatabaseConnection();
});