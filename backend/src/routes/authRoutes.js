
const express = require("express");

const {
  registerUser,
  loginUser,
  sendOTP,
  verifyOTP,
  sendPasswordResetOTP,
  verifyPasswordResetOTP,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/send-otp", sendOTP);

router.post("/verify-otp", verifyOTP);



router.post(
  "/forgot-password/send-otp",
  sendPasswordResetOTP
);

router.post("/forgot-password/verify-otp", verifyPasswordResetOTP);

module.exports = router;
