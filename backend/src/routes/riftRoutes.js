
const express = require("express");

const {
  createRift,
  joinRift,
  getRift,
  startRift,
  getLeaderboard,
  getDashboardStats
} = require("../controllers/riftController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// All Rift routes require a valid JWT
router.use(authMiddleware);

router.post("/create-rift", createRift);
router.post("/join-rift", joinRift);
router.get("/get-rift/:roomCode", getRift);
router.post("/start-rift", startRift);
router.get("/get-leaderboard/:roomCode", getLeaderboard);

// User identity will come from req.user.id
router.get("/dashboard-stats", getDashboardStats);

module.exports = router;
