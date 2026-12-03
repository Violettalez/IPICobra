import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../config/db.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Login and password are required!" });
    }

    const [users] = await db.execute("SELECT * FROM Users WHERE login = ?", [
      login,
    ]);

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid login!",
      });
    }
    const user = users[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid password!",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        login: user.login,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        login: user.login,
      },
    });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({
      success: false,
      message: "Server error!",
      error: error.message,
    });
  }
});

router.post("/user", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Authorization header missing!",
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [users] = await db.execute("SELECT * FROM Users WHERE id = ?", [
      decoded.userId,
    ]);
    if (users.lenth === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found!",
      });
    }
    const user = users[0];
    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        login: user.login,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Error during user data retrieval:", error);
    res.status(500).json({
      success: false,
      message: "Server error!",
      error: error.message,
    });
  }
});
export default router;
