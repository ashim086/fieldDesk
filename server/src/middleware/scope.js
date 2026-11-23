const User = require("../models/User");
const Organization = require("../models/Organization");

const PLATFORM_ROLES = ["super_admin", "auditor"];

/**
 * Middleware to extract and normalize user scope from request headers/query
 */
async function extractScope(req, res, next) {
  try {
    const userId = req.headers["x-user-id"] || req.query.currentUserId;
    let role = req.headers["x-role"] || req.query.role;
    let organizationId = req.headers["x-organization-id"] || req.query.organizationId;

    let currentUser = null;
    if (userId) {
      currentUser = await User.findOne({ id: userId });
      if (currentUser) {
        if (!role) role = currentUser.role;
        // Non-platform roles are tied to their own organization
        if (!PLATFORM_ROLES.includes(currentUser.role)) {
          organizationId = currentUser.organizationId;
        }
      }
    }

    const isPlatformScope = PLATFORM_ROLES.includes(role);

    // If "all" was explicitly passed for platform user
    if (organizationId === "all" || organizationId === "null" || !organizationId) {
      organizationId = null;
    }

    req.userScope = {
      userId,
      role: role || (isPlatformScope ? "super_admin" : "agent"),
      organizationId,
      isPlatformScope,
      currentUser,
    };

    /**
     * Builds MongoDB query filter for organizations
     */
    req.getOrgScopeFilter = async () => {
      // Find active organization IDs
      const activeOrgs = await Organization.find({ isActive: true }).select("id");
      const activeOrgIds = activeOrgs.map((o) => o.id);

      if (req.userScope.isPlatformScope) {
        if (req.userScope.organizationId) {
          return { organizationId: req.userScope.organizationId };
        }
        return { organizationId: { $in: activeOrgIds } };
      }

      // Organization roles: bound to their org
      return { organizationId: req.userScope.organizationId };
    };

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  extractScope,
  PLATFORM_ROLES,
};
