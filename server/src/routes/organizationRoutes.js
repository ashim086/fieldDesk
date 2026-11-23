const express = require("express");
const router = express.Router();
const Organization = require("../models/Organization");
const User = require("../models/User");
const Ticket = require("../models/Ticket");
const { PLATFORM_ROLES } = require("../middleware/scope");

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

  const enriched = orgs.map((org) => {
    const json = org.toJSON();
    return {
      ...json,
      memberCount: memberMap.get(org.id) || 0,
      ticketCount: ticketMap.get(org.id) || 0,
    };
  });

  return isArray ? enriched : enriched[0];
}

// GET /api/organizations
router.get("/organizations", async (req, res, next) => {
  try {
    const { isPlatformScope, organizationId } = req.userScope;

    let query = { isActive: true };
    if (!isPlatformScope) {
      if (!organizationId) {
        return res.json([]);
      }
      query.id = organizationId;
    }

    const orgs = await Organization.find(query).sort({ createdAt: -1 });
    const enriched = await enrichOrganizationCounts(orgs);
    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/slug/:slug
router.get("/organizations/slug/:slug", async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { isPlatformScope, organizationId } = req.userScope;

    const org = await Organization.findOne({ slug, isActive: true });
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    if (!isPlatformScope && org.id !== organizationId) {
      return res.status(403).json({ error: "Access denied to this organization" });
    }

    const enriched = await enrichOrganizationCounts(org);
    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/:id
router.get("/organizations/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isPlatformScope, organizationId } = req.userScope;

    const org = await Organization.findOne({ id, isActive: true });
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    if (!isPlatformScope && org.id !== organizationId) {
      return res.status(403).json({ error: "Access denied to this organization" });
    }

    const enriched = await enrichOrganizationCounts(org);
    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

// POST /api/organizations
router.post("/organizations", async (req, res, next) => {
  try {
    const { isPlatformScope, role } = req.userScope;
    if (!isPlatformScope) {
      return res.status(403).json({ error: "Only platform users can create organizations" });
    }

    const { name, slug, description } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ error: "Name and slug are required" });
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const existing = await Organization.findOne({ slug: cleanSlug });
    if (existing) {
      return res.status(409).json({ error: "Organization with this slug already exists" });
    }

    const newOrg = await Organization.create({
      id: `org-${cleanSlug}`,
      name: name.trim(),
      slug: cleanSlug,
      description: description || "",
      isActive: true,
      archivedAt: null,
      createdAt: new Date().toISOString(),
    });

    const enriched = await enrichOrganizationCounts(newOrg);
    res.status(201).json(enriched);
  } catch (error) {
    next(error);
  }
});

// PUT /api/organizations/:id
router.put("/organizations/:id", async (req, res, next) => {
  try {
    const { isPlatformScope } = req.userScope;
    if (!isPlatformScope) {
      return res.status(403).json({ error: "Only platform users can edit organizations" });
    }

    const { id } = req.params;
    const { name, slug, description } = req.body;

    const org = await Organization.findOne({ id, isActive: true });
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    if (name) org.name = name.trim();
    if (slug) org.slug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
    if (description !== undefined) org.description = description;

    await org.save();
    const enriched = await enrichOrganizationCounts(org);
    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/organizations/:id (Soft-archive)
router.delete("/organizations/:id", async (req, res, next) => {
  try {
    const { isPlatformScope } = req.userScope;
    if (!isPlatformScope) {
      return res.status(403).json({ error: "Only platform users can archive organizations" });
    }

    const { id } = req.params;
    const org = await Organization.findOne({ id, isActive: true });
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    org.isActive = false;
    org.archivedAt = new Date().toISOString();
    await org.save();

    const enriched = await enrichOrganizationCounts(org);
    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
