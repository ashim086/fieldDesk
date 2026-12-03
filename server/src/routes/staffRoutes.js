const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const User = require("../models/User");
const {
  validateCreateStaff,
  validateUpdateStaff,
  cleanString,
} = require("../middleware/validator");
const { requireAuth, authorize, sanitizeUser } = require("../middleware/auth");
const {
  resolveOrgScope,
  assertOrganizationAccess,
  assertActiveOrganization,
} = require("../middleware/tenant");
const { isPlatformRole } = require("../lib/permissions");
const { getNextUserId } = require("../utils/idGenerator");

router.use(requireAuth);

const ORG_ADMIN_ASSIGNABLE_ROLES = ["team_lead", "agent"];

function canAssignRole(req, role) {
  if (req.user.role === "super_admin") return true;
  if (isPlatformRole(role)) return false;
  if (req.user.role === "org_admin") {
    return ORG_ADMIN_ASSIGNABLE_ROLES.includes(role);
  }
  return false;
}

// GET /api/staff - Paginated staff list scoped to the caller's tenant
router.get("/staff", authorize("staff:view"), async (req, res, next) => {
  try {
    const cursor = Math.max(0, parseInt(req.query.cursor, 10) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const scope = await resolveOrgScope(req);

    const filter = {
      organizationId: scope.all
        ? { $in: scope.activeOrganizationIds }
        : scope.organizationId,
    };

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(cursor)
      .limit(limit);

    const nextCursor = cursor + limit < total ? cursor + limit : null;

    res.json({
      data: users.map(sanitizeUser),
      nextCursor,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/staff/all - Non-paginated list of active staff in tenant scope
router.get("/staff/all", authorize("staff:view"), async (req, res, next) => {
  try {
    const scope = await resolveOrgScope(req);
    const users = await User.find({
      isActive: true,
      organizationId: scope.all
        ? { $in: scope.activeOrganizationIds }
        : scope.organizationId,
    }).sort({ name: 1 });

    res.json(users.map(sanitizeUser));
  } catch (error) {
    next(error);
  }
});

// POST /api/staff - Create a new staff member
router.post(
  "/staff",
  authorize("staff:manage"),
  validateCreateStaff,
  async (req, res, next) => {
    try {
      const { name, email, role, avatar, isActive, password } = req.body;

      const assignedOrgId = req.isPlatformUser
        ? cleanString(req.body.organizationId) || req.user.organizationId
        : req.user.organizationId;

      if (isPlatformRole(role)) {
        if (req.user.role !== "super_admin") {
          return res.status(403).json({ error: "Only a platform administrator can assign this role" });
        }
      } else {
        if (!canAssignRole(req, role)) {
          return res.status(403).json({ error: "You cannot assign this role" });
        }
        if (!assignedOrgId) {
          return res.status(400).json({ error: "Organization is required" });
        }
        assertOrganizationAccess(req, assignedOrgId);
        await assertActiveOrganization(assignedOrgId);
      }

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: "A user with this email already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const userAvatar =
        avatar ||
        name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

      const newUser = await User.create({
        id: await getNextUserId(),
        name,
        email,
        avatar: userAvatar,
        passwordHash,
        role,
        organizationId: isPlatformRole(role) ? null : assignedOrgId,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        createdAt: new Date().toISOString(),
      });

      res.status(201).json(sanitizeUser(newUser));
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/staff/:id - Edit staff member
router.put(
  "/staff/:id",
  authorize("staff:manage"),
  validateUpdateStaff,
  async (req, res, next) => {
    try {
      const id = cleanString(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "Invalid user id" });
      }

      const updates = req.body;
      const user = await User.findOne({ id }).select("+passwordHash");
      if (!user) {
        return res.status(404).json({ error: "Staff member not found" });
      }

      assertOrganizationAccess(req, user.organizationId);

      if (isPlatformRole(user.role) && req.user.role !== "super_admin") {
        return res.status(403).json({ error: "Only a platform administrator can modify this account" });
      }

      if (updates.role !== undefined && updates.role !== user.role) {
        if (!canAssignRole(req, updates.role)) {
          return res.status(403).json({ error: "You cannot assign this role" });
        }
        if (isPlatformRole(updates.role) && req.user.role !== "super_admin") {
          return res.status(403).json({ error: "Only a platform administrator can assign this role" });
        }
        user.role = updates.role;
        if (isPlatformRole(updates.role)) {
          user.organizationId = null;
        }
      }

      if (updates.organizationId !== undefined && updates.organizationId !== user.organizationId) {
        if (!req.isPlatformUser) {
          return res.status(403).json({ error: "Cannot change an account's organization" });
        }
        const targetOrgId = cleanString(updates.organizationId);
        await assertActiveOrganization(targetOrgId);
        user.organizationId = targetOrgId;
      }

      if (updates.email && updates.email !== user.email) {
        const emailExists = await User.findOne({ email: updates.email, id: { $ne: id } });
        if (emailExists) {
          return res.status(409).json({ error: "A user with this email already exists" });
        }
        user.email = updates.email;
      }

      if (updates.name) user.name = updates.name.trim();
      if (updates.avatar) user.avatar = updates.avatar;
      if (updates.isActive !== undefined) {
        if (id === req.user.id && !updates.isActive) {
          return res.status(400).json({ error: "You cannot deactivate your own account" });
        }
        user.isActive = Boolean(updates.isActive);
      }
      if (updates.password) {
        user.passwordHash = await bcrypt.hash(updates.password, 12);
      }

      await user.save();
      res.json(sanitizeUser(user));
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/staff/:id - Delete staff member
router.delete("/staff/:id", authorize("staff:manage"), async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid user id" });
    }

    if (id === req.user.id) {
      return res.status(400).json({ error: "You cannot delete your own account" });
    }

    const user = await User.findOne({ id });
    if (!user) {
      return res.status(404).json({ error: "Staff member not found" });
    }

    assertOrganizationAccess(req, user.organizationId);

    if (isPlatformRole(user.role) && req.user.role !== "super_admin") {
      return res.status(403).json({ error: "Only a platform administrator can delete this account" });
    }

    await User.deleteOne({ id });
    res.json({ success: true, message: "Staff member deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
