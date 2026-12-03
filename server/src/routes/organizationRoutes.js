const express = require("express");
const router = express.Router();
const Organization = require("../models/Organization");
const User = require("../models/User");
const Ticket = require("../models/Ticket");
const { validateCreateOrg, cleanString } = require("../middleware/validator");
const { requireAuth, authorize } = require("../middleware/auth");
const {
  resolveOrgScope,
  assertOrganizationAccess,
} = require("../middleware/tenant");

router.use(requireAuth);

async function enrichOrganizationCounts(orgDocs) {
  if (!orgDocs) return null;
  const isArray = Array.isArray(orgDocs);
  const orgs = isArray ? orgDocs : [orgDocs];
  if (orgs.length === 0) return [];

  const orgIds = orgs.map((o) => o.id);

  const [memberCounts, ticketCounts] = await Promise.all([
    User.aggregate([
      { $match: { organizationId: { $in: orgIds }, isActive: true } },
      { $group: { _id: "$organizationId", count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { organizationId: { $in: orgIds } } },
      { $group: { _id: "$organizationId", count: { $sum: 1 } } },
    ]),
  ]);

  const memberMap = new Map(memberCounts.map((m) => [m._id, m.count]));
  const ticketMap = new Map(ticketCounts.map((t) => [t._id, t.count]));

  const enriched = orgs.map((org) => ({
    ...org.toJSON(),
    memberCount: memberMap.get(org.id) || 0,
    ticketCount: ticketMap.get(org.id) || 0,
  }));

  return isArray ? enriched : enriched[0];
}

// GET /api/organizations
router.get("/organizations", authorize("organizations:view"), async (req, res, next) => {
  try {
    const scope = await resolveOrgScope(req);

    const query = scope.all
      ? { isActive: true, id: { $in: scope.activeOrganizationIds } }
      : { isActive: true, id: scope.organizationId };

    const orgs = await Organization.find(query).sort({ createdAt: -1 });
    res.json(await enrichOrganizationCounts(orgs));
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/slug/:slug
router.get("/organizations/slug/:slug", authorize("organizations:view"), async (req, res, next) => {
  try {
    const slug = cleanString(req.params.slug)?.toLowerCase();
    if (!slug) {
      return res.status(400).json({ error: "Invalid organization slug" });
    }

    const org = await Organization.findOne({ slug, isActive: true });
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    assertOrganizationAccess(req, org.id);
    res.json(await enrichOrganizationCounts(org));
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/:id
router.get("/organizations/:id", authorize("organizations:view"), async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid organization id" });
    }

    const org = await Organization.findOne({ id, isActive: true });
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    assertOrganizationAccess(req, org.id);
    res.json(await enrichOrganizationCounts(org));
  } catch (error) {
    next(error);
  }
});

// POST /api/organizations
router.post(
  "/organizations",
  authorize("organizations:manage"),
  validateCreateOrg,
  async (req, res, next) => {
    try {
      if (!req.isPlatformUser) {
        return res.status(403).json({ error: "Only platform users can create organizations" });
      }

      const { name, slug, description } = req.body;

      const existing = await Organization.findOne({ slug });
      if (existing) {
        return res.status(409).json({ error: "An organization with this slug already exists" });
      }

      const newOrg = await Organization.create({
        id: `org-${slug}`,
        name,
        slug,
        description: description || "",
        isActive: true,
        archivedAt: null,
        createdAt: new Date().toISOString(),
      });

      res.status(201).json(await enrichOrganizationCounts(newOrg));
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/organizations/:id
router.put(
  "/organizations/:id",
  authorize("organizations:manage"),
  async (req, res, next) => {
    try {
      if (!req.isPlatformUser) {
        return res.status(403).json({ error: "Only platform users can edit organizations" });
      }

      const id = cleanString(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "Invalid organization id" });
      }

      const { name, slug, description } = req.body;

      const org = await Organization.findOne({ id, isActive: true });
      if (!org) {
        return res.status(404).json({ error: "Organization not found" });
      }

      if (name) {
        const cleanName = cleanString(name);
        if (!cleanName || cleanName.length < 2 || cleanName.length > 100) {
          return res.status(400).json({ error: "Name must be between 2 and 100 characters" });
        }
        org.name = cleanName;
      }

      if (slug) {
        const cleanSlug = cleanString(slug)?.toLowerCase();
        if (!cleanSlug || cleanSlug.length < 2 || cleanSlug.length > 50) {
          return res.status(400).json({ error: "Slug must be between 2 and 50 characters" });
        }
        const existing = await Organization.findOne({ slug: cleanSlug, id: { $ne: id } });
        if (existing) {
          return res.status(409).json({ error: "An organization with this slug already exists" });
        }
        org.slug = cleanSlug;
      }

      if (description !== undefined) {
        org.description = typeof description === "string" ? description.trim() : "";
      }

      await org.save();
      res.json(await enrichOrganizationCounts(org));
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/organizations/:id (Soft-archive)
router.delete(
  "/organizations/:id",
  authorize("organizations:manage"),
  async (req, res, next) => {
    try {
      if (!req.isPlatformUser) {
        return res.status(403).json({ error: "Only platform users can archive organizations" });
      }

      const id = cleanString(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "Invalid organization id" });
      }

      const org = await Organization.findOne({ id, isActive: true });
      if (!org) {
        return res.status(404).json({ error: "Organization not found" });
      }

      org.isActive = false;
      org.archivedAt = new Date().toISOString();
      await org.save();

      res.json(await enrichOrganizationCounts(org));
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
