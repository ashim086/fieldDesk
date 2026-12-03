const express = require("express");
const router = express.Router();
const Permission = require("../models/Permission");
const {
  ROLES,
  defaultPermissionsMap,
} = require("../lib/permissions");
const { requireAuth, requireSuperAdmin } = require("../middleware/auth");

const VALID_PERMISSIONS = new Set(Object.values(defaultPermissionsMap).flat());

router.use(requireAuth);

// Helper to format permission documents into Record<Role, Permission[]>
async function getFormattedPermissions() {
  const docs = await Permission.find();
  const map = {};
  for (const doc of docs) {
    map[doc.role] = doc.permissions;
  }

  for (const role of Object.keys(defaultPermissionsMap)) {
    if (!map[role]) {
      map[role] = defaultPermissionsMap[role] || [];
    }
  }

  return map;
}

function validatePermissionMap(map) {
  if (!map || typeof map !== "object" || Array.isArray(map)) {
    return "Invalid permission map";
  }

  for (const [role, permissions] of Object.entries(map)) {
    if (!ROLES.includes(role)) {
      return `Unknown role: ${role}`;
    }
    if (!Array.isArray(permissions)) {
      return `Permissions for ${role} must be an array`;
    }
    for (const permission of permissions) {
      if (typeof permission !== "string" || !VALID_PERMISSIONS.has(permission)) {
        return `Unknown permission: ${permission}`;
      }
    }
  }

  return null;
}

// GET /api/permissions - Return permission map
router.get("/permissions", requireSuperAdmin, async (req, res, next) => {
  try {
    res.json(await getFormattedPermissions());
  } catch (error) {
    next(error);
  }
});

// PUT /api/permissions - Save complete permission map
router.put("/permissions", requireSuperAdmin, async (req, res, next) => {
  try {
    const validationError = validatePermissionMap(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const updates = Object.entries(req.body).map(([role, permissions]) =>
      Permission.findOneAndUpdate(
        { role },
        { role, permissions },
        { upsert: true, new: true }
      )
    );

    await Promise.all(updates);
    res.json(await getFormattedPermissions());
  } catch (error) {
    next(error);
  }
});

// PATCH /api/permissions/toggle - Toggle single permission for a role
router.patch("/permissions/toggle", requireSuperAdmin, async (req, res, next) => {
  try {
    const { role, permission } = req.body;
    if (!ROLES.includes(role) || !VALID_PERMISSIONS.has(permission)) {
      return res.status(400).json({ error: "Valid role and permission are required" });
    }

    let roleDoc = await Permission.findOne({ role });
    if (!roleDoc) {
      roleDoc = new Permission({
        role,
        permissions: defaultPermissionsMap[role] || [],
      });
    }

    const index = roleDoc.permissions.indexOf(permission);
    if (index === -1) {
      roleDoc.permissions.push(permission);
    } else {
      roleDoc.permissions.splice(index, 1);
    }

    await roleDoc.save();
    res.json(await getFormattedPermissions());
  } catch (error) {
    next(error);
  }
});

// POST /api/permissions/reset - Reset to default seed permissions
router.post("/permissions/reset", requireSuperAdmin, async (req, res, next) => {
  try {
    await Permission.deleteMany({});
    const docs = Object.entries(defaultPermissionsMap).map(([role, permissions]) => ({
      role,
      permissions,
    }));
    await Permission.insertMany(docs);

    res.json(await getFormattedPermissions());
  } catch (error) {
    next(error);
  }
});

module.exports = router;
