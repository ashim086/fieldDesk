const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { validateLogin, cleanString } = require("../middleware/validator");

// Authenticate user by ID (matches frontend authenticateUser)
router.post("/auth/login", validateLogin, async (req, res, next) => {
  try {
    const { userId } = req.body;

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

    const orgId = cleanString(req.query.organizationId);
    if (orgId && orgId !== "all") {
      filter.organizationId = orgId;
    }

    const role = cleanString(req.query.role);
    if (role) {
      filter.role = role;
    }

    const users = await User.find(filter).sort({ name: 1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// Get user by id
router.get("/users/:id", async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid user id" });
    }

    const user = await User.findOne({ id });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
