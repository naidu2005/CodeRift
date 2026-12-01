const express = require("express");

const {
  runCode,
  submitSolution,
  testJudge0
} = require("../controllers/codeController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/run", authMiddleware, runCode);
router.post("/submit", authMiddleware, submitSolution);

// Temporary Judge0 connectivity test
router.get("/test-judge0", authMiddleware, testJudge0);

module.exports = router;