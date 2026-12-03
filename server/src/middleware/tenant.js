const Organization = require("../models/Organization");
const User = require("../models/User");
const { isPlatformRole } = require("../lib/permissions");
const { cleanString } = require("./validator");

function requestedOrganizationId(req) {
  return cleanString(req.query.organizationId);
}

async function getActiveOrganizationIds() {
  const organizations = await Organization.find({ isActive: true }).select("id").lean();
  return organizations.map((organization) => organization.id);
}

/**
 * Resolves the tenant scope strictly from the authenticated user.
 * Query parameters may only narrow the scope for platform users.
 */
async function resolveOrgScope(req) {
  const requested = requestedOrganizationId(req);

  if (isPlatformRole(req.user.role)) {
    if (requested && requested !== "all") {
      const organization = await Organization.findOne({ id: requested, isActive: true });
      if (!organization) {
        const error = new Error("Organization not found or inactive");
        error.status = 404;
        throw error;
      }
      return { organizationId: requested, activeOrganizationIds: [requested], all: false };
    }

    return {
      organizationId: null,
      activeOrganizationIds: await getActiveOrganizationIds(),
      all: true,
    };
  }

  if (!req.user.organizationId) {
    const error = new Error("No organization is assigned to this account");
    error.status = 403;
    throw error;
  }

  return {
    organizationId: req.user.organizationId,
    activeOrganizationIds: [req.user.organizationId],
    all: false,
  };
}

function assertOrganizationAccess(req, organizationId) {
  if (isPlatformRole(req.user.role)) return;
  if (organizationId !== req.user.organizationId) {
    const error = new Error("Access denied to another organization's data");
    error.status = 403;
    throw error;
  }
}

async function assertActiveOrganization(organizationId) {
  const organization = await Organization.findOne({ id: organizationId, isActive: true });
  if (!organization) {
    const error = new Error("Organization not found or inactive");
    error.status = 400;
    throw error;
  }
  return organization;
}

async function assertAssignableMember(userId, organizationId) {
  if (!userId) return null;
  const user = await User.findOne({
    id: userId,
    organizationId,
    isActive: true,
  });
  if (!user) {
    const error = new Error("Assignee must be an active member of this organization");
    error.status = 400;
    throw error;
  }
  return user;
}

module.exports = {
  resolveOrgScope,
  assertOrganizationAccess,
  assertActiveOrganization,
  assertAssignableMember,
  getActiveOrganizationIds,
  requestedOrganizationId,
};
