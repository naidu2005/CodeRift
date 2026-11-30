
const axios = require("axios");
require("dotenv").config();

const transporter = {
  sendMail: async ({ to, subject, text, html }) => {
    if (!process.env.BREVO_API_KEY) {
      throw new Error("BREVO_API_KEY is not configured");
    }

    if (!process.env.EMAIL_USER) {
      throw new Error("EMAIL_USER is not configured");
    }

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          name: "CodeRift",
          email: process.env.EMAIL_USER,
        },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      },
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        timeout: 15000,
      }
    );

    return response.data;
  },
};

module.exports = transporter;
