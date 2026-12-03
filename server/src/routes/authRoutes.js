const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const User = require("../models/User");
const Organization = require("../models/Organization");
const Session = require("../models/Session");
const {
  validateLogin,
  validateRegister,
  cleanString,
} = require("../middleware/validator");
const {
  createSession,
  destroySession,
  clearSessionCookie,
  requireAuth,
  sanitizeUser,
  getPermissionsForRole,
  isPlatformRole,
} = require("../middleware/auth");
const { resolveOrgScope } = require("../middleware/tenant");
const { getNextUserId } = require("../utils/idGenerator");

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

async function buildSessionPayload(user) {
  const safeUser = sanitizeUser(user);
  const organization = user.organizationId
    ? await Organization.findOne({ id: user.organizationId })
    : null;
  const permissions = await getPermissionsForRole(user.role);

  return {
    user: safeUser,
    organization: organization ? organization.toJSON() : null,
    permissions,
  };
}

// POST /api/auth/register - Create an organization and its first administrator
router.post("/auth/register", validateRegister, async (req, res, next) => {
  try {
    const { name, email, password, organizationName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const baseSlug = req.body.organizationSlug || slugify(organizationName);
    if (!baseSlug) {
      return res.status(400).json({ error: "Could not derive an organization slug" });
    }

    let slug = baseSlug;
    let suffix = 2;
    while (await Organization.findOne({ $or: [{ slug }, { id: `org-${slug}` }] })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date().toISOString();

    const organization = await Organization.create({
      id: `org-${slug}`,
      name: organizationName,
      slug,
      description: "",
      isActive: true,
      archivedAt: null,
      createdAt: now,
    });

    const user = await User.create({
      id: await getNextUserId(),
      name,
      email,
      avatar: name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
      passwordHash,
      role: "org_admin",
      organizationId: organization.id,
      isActive: true,
      createdAt: now,
    });

    await createSession(req, res, user);
    const payload = await buildSessionPayload(user);
    res.status(201).json(payload);
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login - Email and password authentication
router.post("/auth/login", validateLogin, async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: "This account has been deactivated" });
    }

    if (!isPlatformRole(user.role)) {
      const organization = await Organization.findOne({
        id: user.organizationId,
        isActive: true,
      });
      if (!organization) {
        return res.status(403).json({ error: "Organization is inactive" });
      }
    }

    await createSession(req, res, user);
    const payload = await buildSessionPayload(user);
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout - Revoke the current session
router.post("/auth/logout", async (req, res, next) => {
  try {
    await destroySession(req, res);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me - Return the authenticated user's session context
router.get("/auth/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findOne({ id: req.user.id });
    const payload = await buildSessionPayload(user);
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

// GET /api/users - List active users within the caller's tenant scope
router.get("/users", requireAuth, async (req, res, next) => {
  try {
    const scope = await resolveOrgScope(req);
    const filter = {
      isActive: true,
      organizationId: scope.all
        ? { $in: scope.activeOrganizationIds }
        : scope.organizationId,
    };

    const role = cleanString(req.query.role);
    if (role) filter.role = role;

    const users = await User.find(filter).sort({ name: 1 });
    res.json(users.map(sanitizeUser));
  } catch (error) {
    next(error);
  }
});

// GET /api/users/:id - Get a single user within the caller's tenant scope
router.get("/users/:id", requireAuth, async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid user id" });
    }

    const user = await User.findOne({ id, isActive: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (
      !isPlatformRole(req.user.role) &&
      user.organizationId !== req.user.organizationId
    ) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(sanitizeUser(user));
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/sessions/revoke-all - Sign out every device for the current user
router.post("/auth/sessions/revoke-all", requireAuth, async (req, res, next) => {
  try {
    await Session.updateMany(
      { userId: req.user.id, revokedAt: null },
      { $set: { revokedAt: new Date().toISOString() } }
    );
    clearSessionCookie(res);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
