const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Authenticate user by ID (matches frontend authenticateUser)
router.post("/auth/login", async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    const user = await User.findOne({ id: userId });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: "Account is inactive" });
    }

    res.json({ user: user.toJSON() });
  } catch (error) {
    next(error);
  }
});

// Get available active users (matches frontend getAvailableUsers)
router.get("/users", async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.organizationId) {
      filter.organizationId = req.query.organizationId;
    }
    if (req.query.role) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter);
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// Get user by id
router.get("/users/:id", async (req, res, next) => {
  try {
    const user = await User.findOne({ id: req.params.id });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
