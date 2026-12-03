const crypto = require("crypto");
const Session = require("../models/Session");
const User = require("../models/User");
const Organization = require("../models/Organization");
const Permission = require("../models/Permission");
const {
  PLATFORM_ROLES,
  defaultPermissionsMap,
  isPlatformRole,
} = require("../lib/permissions");

const SESSION_COOKIE = "fielddesk_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function cookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  const sameSite = process.env.COOKIE_SAME_SITE || (isProduction ? "none" : "lax");
  return {
    httpOnly: true,
    secure: isProduction || sameSite === "none",
    sameSite,
    path: "/",
    maxAge: SESSION_TTL_MS,
  };
}

function sanitizeUser(user) {
  if (!user) return null;
  const json = typeof user.toJSON === "function" ? user.toJSON() : { ...user };
  delete json.passwordHash;
  return json;
}

function getRawToken(req) {
  const cookieToken = req.cookies ? req.cookies[SESSION_COOKIE] : null;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }

  return null;
}

async function createSession(req, res, user) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);

  await Session.deleteMany({
    userId: user.id,
    $or: [{ revokedAt: { $ne: null } }, { expiresAt: { $lt: new Date() } }],
  });

  await Session.create({
    tokenHash,
    userId: user.id,
    organizationId: user.organizationId || null,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    userAgent: (req.headers["user-agent"] || "").slice(0, 255),
    ip: req.ip || "",
  });

  res.cookie(SESSION_COOKIE, rawToken, cookieOptions());
  return rawToken;
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}

async function destroySession(req, res) {
  const rawToken = getRawToken(req);
  if (rawToken) {
    await Session.updateOne(
      { tokenHash: hashToken(rawToken), revokedAt: null },
      { $set: { revokedAt: new Date().toISOString() } }
    );
  }
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}

async function requireAuth(req, res, next) {
  try {
    const rawToken = getRawToken(req);
    if (!rawToken) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const session = await Session.findOne({
      tokenHash: hashToken(rawToken),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      res.clearCookie(SESSION_COOKIE, cookieOptions());
      return res.status(401).json({ error: "Session expired. Please sign in again." });
    }

    const user = await User.findOne({ id: session.userId, isActive: true });
    if (!user) {
      session.revokedAt = new Date().toISOString();
      await session.save();
      res.clearCookie(SESSION_COOKIE, cookieOptions());
      return res.status(401).json({ error: "Account is no longer active" });
    }

    if (!isPlatformRole(user.role)) {
      if (!user.organizationId) {
        return res.status(403).json({ error: "No organization is assigned to this account" });
      }
      const organization = await Organization.findOne({
        id: user.organizationId,
        isActive: true,
      });
      if (!organization) {
        return res.status(403).json({ error: "Organization is inactive" });
      }
    }

    req.user = sanitizeUser(user);
    req.session = session;
    req.isPlatformUser = isPlatformRole(user.role);
    next();
  } catch (error) {
    next(error);
  }
}

async function getPermissionsForRole(role) {
  if (role === "super_admin") {
    return Object.values(defaultPermissionsMap).flat();
  }

  const doc = await Permission.findOne({ role });
  return doc ? doc.permissions : defaultPermissionsMap[role] || [];
}

function authorize(...requiredPermissions) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      if (req.user.role === "super_admin") {
        return next();
      }

      const permissions = await getPermissionsForRole(req.user.role);
      const allowed = requiredPermissions.every((permission) =>
        permissions.includes(permission)
      );

      if (!allowed) {
        return res.status(403).json({ error: "You do not have permission to perform this action" });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

async function userHasPermission(req, permission) {
  if (!req.user) return false;
  if (req.user.role === "super_admin") return true;
  const permissions = await getPermissionsForRole(req.user.role);
  return permissions.includes(permission);
}

function requireSuperAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role !== "super_admin") {
    return res.status(403).json({ error: "This action requires a platform administrator" });
  }
  next();
}

module.exports = {
  SESSION_COOKIE,
  createSession,
  destroySession,
  clearSessionCookie,
  requireAuth,
  authorize,
  getPermissionsForRole,
  userHasPermission,
  requireSuperAdmin,
  sanitizeUser,
  isPlatformRole,
  PLATFORM_ROLES,
};
