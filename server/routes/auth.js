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
        company: user.company,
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
        company: user.company,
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
router.post("/employees", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization header missing!",
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [users] = await db.execute(
      "SELECT * FROM Users WHERE id != ? AND company = ?",
      [decoded.userId, decoded.company],
    );
    res.status(200).json({
      success: true,
      users: users.map((user) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        contacts: user.contacts,
        avatar: user.avatar,
        dni_nie: user.DNI_NIE,
        n_ss: user.N_SS,
        status: user.status,
        type: user.type,
        dop_info: user.dop_info,
      })),
    });
  } catch (error) {
    console.error("Error getting all employees:", error);
    res.status(500).json({
      success: false,
      message: "Server error!",
      error: error.message,
    });
  }
});

router.post("/addNewEmployee", async (req, res) => {
  try {
    // 1. Check authorization
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing or invalid!",
      });
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify JWT token
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          error.name === "TokenExpiredError"
            ? "Your session has expired. Please log in again."
            : "Invalid authorization token!",
      });
    }

    if (!decoded.company) {
      return res.status(403).json({
        success: false,
        message: "Company information is missing from your account!",
      });
    }

    // 3. Get form data
    const {
      firstName,
      lastName,
      dni_nie,
      n_ss,
      role,
      type,
      contacts,
      login,
      password,
      dop_info,
    } = req.body;

    // 4. Validate required fields
    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !dni_nie?.trim() ||
      !n_ss?.trim() ||
      !role ||
      !type ||
      !login?.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be filled!",
      });
    }

    // 5. Check if user already exists
    let existingUser;

    try {
      [existingUser] = await db.execute(
        `SELECT id FROM Users
         WHERE company = ?
         AND (login = ? OR DNI_NIE = ? OR N_SS = ?)`,
        [decoded.company, login.trim(), dni_nie.trim(), n_ss.trim()],
      );
    } catch (error) {
      console.error("Database error during duplicate check:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to check existing employees!",
      });
    }

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User with this login, DNI/NIE or N_SS already exists!",
      });
    }

    // 6. Hash password
    let hashedPassword;

    try {
      hashedPassword = await bcrypt.hash(password, 10);
    } catch (error) {
      console.error("Password hashing error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to secure employee password!",
      });
    }

    // 7. Insert new employee
    let result;

    try {
      const statusDefault = "active";
      [result] = await db.execute(
        `INSERT INTO Users
        (firstName, lastName, DNI_NIE, N_SS, role, type, contacts,
         login, password, dop_info, company, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          firstName.trim(),
          lastName.trim(),
          dni_nie.trim(),
          n_ss.trim(),
          role,
          type || null,
          contacts?.trim() || null,
          login.trim(),
          hashedPassword,
          dop_info?.trim() || null,
          decoded.company,
          statusDefault.trim(),
        ],
      );
    } catch (error) {
      console.error("Database error during employee creation:", error);

      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message: "An employee with these details already exists!",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to create employee!",
      });
    }

    // 8. Success
    return res.status(201).json({
      success: true,
      message: "Employee successfully created!",
      employeeId: result.insertId,
    });
  } catch (error) {
    console.error("Unexpected error during employee creation:", error);

    return res.status(500).json({
      success: false,
      message: "An unexpected server error occurred!",
    });
  }
});

router.post("/deleteUser", async (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "User ID is required!",
    });
  }

  try {
    const [result] = await db.execute("DELETE FROM Users WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found!",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Employee successfully deleted!",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return res.status(500).json({
      success: false,
      message: "Some server error during delete user by ID",
    });
  }
});
router.post("/user", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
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
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        contacts: user.contacts,
        avatar: user.avatar,

        company: user.company,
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
router.post("/archiveUser", async (req, res) => {
  try {
    // 3. Check user ID
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "User ID is required!",
      });
    }

    // 4. Check if employee exists
    const [users] = await db.execute(
      "SELECT id, status FROM Users WHERE id = ? ",
      [id],
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found!",
      });
    }

    if (users[0].status === "archive") {
      return res.status(409).json({
        success: false,
        message: "Employee is already archived!",
      });
    }

    // 5. Archive employee
    await db.execute("UPDATE Users SET status = ? WHERE id = ?", [
      "archive",
      id,
    ]);

    // 6. Success
    return res.status(200).json({
      success: true,
      message: "Employee successfully archived!",
    });
  } catch (error) {
    console.error("Archivation user error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during employee archivation!",
    });
  }
});
router.post("/unarchiveUser", async (req, res) => {
  try {
    // 3. Check user ID
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "User ID is required!",
      });
    }

    // 4. Check if employee exists
    const [users] = await db.execute(
      "SELECT id, status FROM Users WHERE id = ? ",
      [id],
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found!",
      });
    }

    if (users[0].status === "active") {
      return res.status(409).json({
        success: false,
        message: "Employee is already unarchived!",
      });
    }

    // 5. Archive employee
    await db.execute("UPDATE Users SET status = ? WHERE id = ?", [
      "active",
      id,
    ]);

    // 6. Success
    return res.status(200).json({
      success: true,
      message: "Employee successfully unarchived!",
    });
  } catch (error) {
    console.error("Unarchivation user error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during employee unarchivation!",
    });
  }
});
export default router;
