
const express = require("express");

const {
  runCode,
  submitSolution
} = require("../controllers/codeController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Both code execution endpoints require authentication
router.post("/run", authMiddleware, runCode);
router.post("/submit", authMiddleware, submitSolution);

module.exports = router;
