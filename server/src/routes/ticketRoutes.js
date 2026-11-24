const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const Organization = require("../models/Organization");
const {
  validateCreateTicket,
  validateUpdateTicket,
  cleanString,
} = require("../middleware/validator");
const { getNextTicketId } = require("../utils/idGenerator");

// GET /api/tickets - Paginated tickets with filters and scoping
router.get("/tickets", async (req, res, next) => {
  try {
    const cursor = Math.max(0, parseInt(req.query.cursor, 10) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const status = cleanString(req.query.status);
    const priority = cleanString(req.query.priority);
    const assigneeId = cleanString(req.query.assigneeId);
    const queryOrgId = cleanString(req.query.organizationId);

    const { isPlatformScope, organizationId, role, userId } = req.userScope;

    // Only tickets from active organizations
    const activeOrgs = await Organization.find({ isActive: true }).select("id");
    const activeOrgIds = activeOrgs.map((o) => o.id);

    const filter = {
      organizationId: { $in: activeOrgIds },
    };

    // Scoping
    if (queryOrgId && queryOrgId !== "all") {
      filter.organizationId = queryOrgId;
    } else if (!isPlatformScope) {
      filter.organizationId = organizationId;
    }

    // Role-specific filtering (agents only see their assigned tickets)
    if (role === "agent" && !assigneeId) {
      filter.assigneeId = userId;
    }

    // Explicit query filters (sanitized against NoSQL injection)
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assigneeId) filter.assigneeId = assigneeId;

    const total = await Ticket.countDocuments(filter);
    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .skip(cursor)
      .limit(limit);

    const nextCursor = cursor + limit < total ? cursor + limit : null;

    res.json({
      data: tickets,
      nextCursor,
      total,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/tickets/:id - Single ticket by ID
router.get("/tickets/:id", async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }

    const { isPlatformScope, organizationId } = req.userScope;

    const ticket = await Ticket.findOne({ id });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    if (!isPlatformScope && ticket.organizationId !== organizationId) {
      return res.status(403).json({ error: "Access denied to ticket from another organization" });
    }

    res.json(ticket);
  } catch (error) {
    next(error);
  }
});

// POST /api/tickets - Create a new ticket
router.post("/tickets", validateCreateTicket, async (req, res, next) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      organizationId: bodyOrgId,
      assigneeId,
      createdById,
      tags,
    } = req.body;
    const { isPlatformScope, organizationId, userId } = req.userScope;

    const orgId = isPlatformScope ? bodyOrgId || organizationId : organizationId;
    if (!orgId) {
      return res.status(400).json({ error: "Organization is required" });
    }

    // Verify target organization is active
    const org = await Organization.findOne({ id: orgId, isActive: true });
    if (!org) {
      return res.status(400).json({ error: "Selected organization is invalid or inactive" });
    }

    // Collision-free sequential ID generation
    const newId = await getNextTicketId();
    const now = new Date().toISOString();

    const newTicket = await Ticket.create({
      id: newId,
      title: title.trim(),
      description: description ? description.trim() : "",
      status: status || "open",
      priority: priority || "medium",
      organizationId: orgId,
      assigneeId: assigneeId || null,
      createdById: createdById || userId || "user-sa",
      tags: Array.isArray(tags) ? tags : [],
      createdAt: now,
      updatedAt: now,
    });

    res.status(201).json(newTicket);
  } catch (error) {
    next(error);
  }
});

// PUT /api/tickets/:id - Edit ticket
router.put("/tickets/:id", validateUpdateTicket, async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }

    const { isPlatformScope, organizationId } = req.userScope;
    const updates = req.body;

    const ticket = await Ticket.findOne({ id });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    if (!isPlatformScope && ticket.organizationId !== organizationId) {
      return res.status(403).json({ error: "Cannot edit ticket from another organization" });
    }

    if (updates.title !== undefined) ticket.title = updates.title.trim();
    if (updates.description !== undefined) ticket.description = updates.description.trim();
    if (updates.status !== undefined) ticket.status = updates.status;
    if (updates.priority !== undefined) ticket.priority = updates.priority;
    if (updates.assigneeId !== undefined) ticket.assigneeId = updates.assigneeId;
    if (updates.tags !== undefined) ticket.tags = updates.tags;
    if (updates.organizationId !== undefined && isPlatformScope) {
      ticket.organizationId = updates.organizationId;
    }

    ticket.updatedAt = new Date().toISOString();
    await ticket.save();

    res.json(ticket);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tickets/:id - Delete ticket
router.delete("/tickets/:id", async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }

    const { isPlatformScope, organizationId } = req.userScope;

    const ticket = await Ticket.findOne({ id });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    if (!isPlatformScope && ticket.organizationId !== organizationId) {
      return res.status(403).json({ error: "Cannot delete ticket from another organization" });
    }

    await Ticket.deleteOne({ id });
    res.json({ success: true, message: "Ticket deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
