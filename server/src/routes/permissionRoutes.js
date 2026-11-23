const express = require("express");
const router = express.Router();
const Permission = require("../models/Permission");
const { defaultPermissionsMap } = require("../seed/seedData");

// Helper to format permission documents into Record<Role, Permission[]>
async function getFormattedPermissions() {
  const docs = await Permission.find();
  const map = {};
  for (const doc of docs) {
    map[doc.role] = doc.permissions;
  }

  // Ensure all roles exist
  for (const role of Object.keys(defaultPermissionsMap)) {
    if (!map[role]) {
      map[role] = defaultPermissionsMap[role] || [];
    }
  }

  return map;
}

// GET /api/permissions - Return permission map
router.get("/permissions", async (req, res, next) => {
  try {
    const map = await getFormattedPermissions();
    res.json(map);
  } catch (error) {
    next(error);
  }
});

// PUT /api/permissions - Save complete permission map
router.put("/permissions", async (req, res, next) => {
  try {
    const newMap = req.body;
    if (!newMap || typeof newMap !== "object") {
      return res.status(400).json({ error: "Invalid permission map" });
    }

    const updates = Object.entries(newMap).map(([role, permissions]) =>
      Permission.findOneAndUpdate(
        { role },
        { role, permissions: Array.isArray(permissions) ? permissions : [] },
        { upsert: true, new: true }
      )
    );

    await Promise.all(updates);
    const updatedMap = await getFormattedPermissions();
    res.json(updatedMap);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/permissions/toggle - Toggle single permission for a role
router.patch("/permissions/toggle", async (req, res, next) => {
  try {
    const { role, permission } = req.body;
    if (!role || !permission) {
      return res.status(400).json({ error: "Role and permission are required" });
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
    const updatedMap = await getFormattedPermissions();
    res.json(updatedMap);
  } catch (error) {
    next(error);
  }
});

// POST /api/permissions/reset - Reset to default seed permissions
router.post("/permissions/reset", async (req, res, next) => {
  try {
    await Permission.deleteMany({});
    const docs = Object.entries(defaultPermissionsMap).map(([role, permissions]) => ({
      role,
      permissions,
    }));
    await Permission.insertMany(docs);

    const map = await getFormattedPermissions();
    res.json(map);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
