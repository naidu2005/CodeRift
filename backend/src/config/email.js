
const axios = require("axios");
require("dotenv").config();

const transporter = {
  sendMail: async ({ to, subject, text, html }) => {
    const {
      GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET,
      GOOGLE_REFRESH_TOKEN,
      EMAIL_USER,
    } = process.env;

    if (
      !GOOGLE_CLIENT_ID ||
      !GOOGLE_CLIENT_SECRET ||
      !GOOGLE_REFRESH_TOKEN ||
      !EMAIL_USER
    ) {
      throw new Error("Gmail API environment variables are missing");
    }

    // 1. Get a fresh Gmail access token
    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        refresh_token: GOOGLE_REFRESH_TOKEN,
        grant_type: "refresh_token",
      }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        timeout: 15000,
      }
    );

    const accessToken = tokenResponse.data.access_token;

    // 2. Construct email message
    const boundary = `CodeRift_${Date.now()}`;

    const encodeHeader = (value) =>
      `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;

    const toBase64 = (value) =>
      Buffer.from(value || "", "utf8").toString("base64");

    const message = [
      `From: CodeRift <${EMAIL_USER}>`,
      `To: ${to}`,
      `Subject: ${encodeHeader(subject)}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      toBase64(text),
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      toBase64(html),
      `--${boundary}--`,
      "",
    ].join("\r\n");

    // 3. Gmail API requires base64url encoded MIME
    const raw = Buffer.from(message, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    // 4. Send email through Gmail API
    const response = await axios.post(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
      { raw },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    return response.data;
  },
};

module.exports = transporter;
