const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Organization = require("../models/Organization");

// GET /api/staff - Paginated staff list with cursor
router.get("/staff", async (req, res, next) => {
  try {
    const cursor = parseInt(req.query.cursor, 10) || 0;
    const limit = parseInt(req.query.limit, 10) || 10;
    const { isPlatformScope, organizationId } = req.userScope;

    // Get active organizations
    const activeOrgs = await Organization.find({ isActive: true }).select("id");
    const activeOrgIds = activeOrgs.map((o) => o.id);

    const filter = {
      organizationId: { $in: activeOrgIds },
    };

    if (req.query.organizationId && req.query.organizationId !== "all") {
      filter.organizationId = req.query.organizationId;
    } else if (!isPlatformScope) {
      filter.organizationId = organizationId;
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(cursor)
      .limit(limit);

    const nextCursor = cursor + limit < total ? cursor + limit : null;

    res.json({
      data: users,
      nextCursor,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/staff/all - Non-paginated list of all staff
router.get("/staff/all", async (req, res, next) => {
  try {
    const activeOrgs = await Organization.find({ isActive: true }).select("id");
    const activeOrgIds = activeOrgs.map((o) => o.id);

    const users = await User.find({
      organizationId: { $in: activeOrgIds },
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    next(error);
  }
});

// POST /api/staff - Create a new staff member
router.post("/staff", async (req, res, next) => {
  try {
    const { name, email, role, avatar, organizationId, isActive } = req.body;
    const { isPlatformScope } = req.userScope;

    const assignedOrgId = isPlatformScope
      ? organizationId
      : req.userScope.organizationId;

    if (!name || !email || !role || !assignedOrgId) {
      return res.status(400).json({ error: "Name, email, role, and organization are required" });
    }

    // Check existing email
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: "User with this email already exists" });
    }

    // Generate avatar initials if not provided
    const userAvatar =
      avatar ||
      name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    // Generate ID
    const userCount = await User.countDocuments();
    const newId = `user-${String(userCount + 1).padStart(3, "0")}`;

    const newUser = await User.create({
      id: newId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      avatar: userAvatar,
      role,
      organizationId: assignedOrgId,
      isActive: isActive !== undefined ? isActive : true,
      createdAt: new Date().toISOString(),
    });

    res.status(201).json(newUser);
  } catch (error) {
    next(error);
  }
});

// PUT /api/staff/:id - Edit staff member
router.put("/staff/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isPlatformScope, organizationId } = req.userScope;
    const updates = req.body;

    const user = await User.findOne({ id });
    if (!user) {
      return res.status(404).json({ error: "Staff member not found" });
    }

    if (!isPlatformScope && user.organizationId !== organizationId) {
      return res.status(403).json({ error: "Cannot modify staff from another organization" });
    }

    if (updates.organizationId && !isPlatformScope && updates.organizationId !== organizationId) {
      return res.status(403).json({ error: "Cannot change organization to an unauthorized one" });
    }

    if (updates.name) user.name = updates.name.trim();
    if (updates.email) user.email = updates.email.trim().toLowerCase();
    if (updates.avatar) user.avatar = updates.avatar;
    if (updates.role) user.role = updates.role;
    if (updates.organizationId !== undefined) user.organizationId = updates.organizationId;
    if (updates.isActive !== undefined) user.isActive = updates.isActive;

    await user.save();
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/staff/:id - Delete staff member
router.delete("/staff/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isPlatformScope, organizationId } = req.userScope;

    const user = await User.findOne({ id });
    if (!user) {
      return res.status(404).json({ error: "Staff member not found" });
    }

    if (!isPlatformScope && user.organizationId !== organizationId) {
      return res.status(403).json({ error: "Cannot delete staff from another organization" });
    }

    await User.deleteOne({ id });
    res.json({ success: true, message: "Staff member deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
