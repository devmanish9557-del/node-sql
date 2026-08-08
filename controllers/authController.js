const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

exports.generateSessionToken = async (req, res) => {
  try {
    const staticToken = req.headers["x-static-token"];

    if (!staticToken) {
      return res.status(400).json({
        success: false,
        message: "Static token is required",
      });
    }

    if (!process.env.STATIC_TOKEN) {
      return res.status(500).json({
        success: false,
        message: "STATIC_TOKEN is not configured",
      });
    }

    if (staticToken !== process.env.STATIC_TOKEN) {
      return res.status(401).json({
        success: false,
        message: "Invalid static token",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT_SECRET is not configured",
      });
    }

    const sessionToken = jwt.sign(
      {
        type: "session",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    return res.status(200).json({
      success: true,
      sessionToken,
    });
  } catch (error) {
    console.error("Generate session token error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

exports.login = (req, res) => {
  const sessionToken = req.headers["x-session-token"];

  const { email, password } = req.body;

  // Check session token
  if (!sessionToken) {
    return res.status(400).json({
      success: false,
      message: "Session token is required",
    });
  }

  // Check email/password
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  // Verify session token
  let decoded;

  try {
    decoded = jwt.verify(
      sessionToken,
      process.env.JWT_SECRET
    );
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session token",
    });
  }

  // Make sure this is a session token
  if (decoded.type !== "session") {
    return res.status(401).json({
      success: false,
      message: "Invalid session token",
    });
  }

  // Find user by email
  const sql = `
    SELECT id, email, password
    FROM users
    WHERE email = ?
    LIMIT 1
  `;

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error("Database error:", err);

      return res.status(500).json({
        success: false,
        message: "Database error",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = results[0];

    try {
      const passwordMatch = password === user.password;

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Generate auth token
      const authToken = jwt.sign(
        {
          type: "auth",
          userId: user.id,
          email: user.email,
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "24h",
        }
      );

      return res.status(200).json({
        success: true,
        message: "Login successful",
        authToken,
      });
    } catch (error) {
      console.error("Password verification error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  });
};