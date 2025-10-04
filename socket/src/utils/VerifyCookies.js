const jwt = require("jsonwebtoken");
const cookie = require("cookie");
require("dotenv").config();

/**
 * Verifies cookies containing JWT.
 * @param {string} cookiesHeader - The raw cookie string from the request headers.
 * @returns {object|null} - The decoded JWT payload if valid, or null if invalid.
 */
function verifyCookies(cookiesHeader) {
  if (!cookiesHeader) {
    console.error("No cookies found.");
    throw new Error("Cookies not found");
  }

  try {
    // Parse cookies using the 'cookie' library
    const cookies = cookie.parse(cookiesHeader);

    // Check if the JWT cookie exists
    const token = cookies.token; // Assuming the JWT is stored in a cookie named 'token'
    if (!token) {
      console.error("JWT token not found in cookies.");
      throw new Error("Invalid Token");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("Secret Key is not defined");
    }

    // Verify and decode the JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (err) {
    console.error("JWT verification failed:", err.message);
    throw new Error("JWT verification failed");
  }
}

module.exports = { verifyCookies };
