const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const {
  validateCreateTicket,
  validateUpdateTicket,
  cleanString,
} = require("../middleware/validator");
const { requireAuth, authorize, userHasPermission } = require("../middleware/auth");
const {
  resolveOrgScope,
  assertOrganizationAccess,
  assertActiveOrganization,
  assertAssignableMember,
} = require("../middleware/tenant");
const { getNextTicketId } = require("../utils/idGenerator");

router.use(requireAuth);

// GET /api/tickets - Paginated tickets with filters and tenant scoping
router.get("/tickets", authorize("tickets:view"), async (req, res, next) => {
  try {
    const cursor = Math.max(0, parseInt(req.query.cursor, 10) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const status = cleanString(req.query.status);
    const priority = cleanString(req.query.priority);
    const assigneeId = cleanString(req.query.assigneeId);

    const scope = await resolveOrgScope(req);

    const filter = {
      organizationId: scope.all
        ? { $in: scope.activeOrganizationIds }
        : scope.organizationId,
    };

    // Agents may only see their own tickets, regardless of query parameters.
    if (req.user.role === "agent") {
      filter.assigneeId = req.user.id;
    } else if (assigneeId) {
      filter.assigneeId = assigneeId;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const total = await Ticket.countDocuments(filter);
    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .skip(cursor)
      .limit(limit);

    const nextCursor = cursor + limit < total ? cursor + limit : null;

    res.json({ data: tickets, nextCursor, total });
  } catch (error) {
    next(error);
  }
});

// GET /api/tickets/:id - Single ticket by ID
router.get("/tickets/:id", authorize("tickets:view"), async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }

    const ticket = await Ticket.findOne({ id });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    assertOrganizationAccess(req, ticket.organizationId);

    if (req.user.role === "agent" && ticket.assigneeId !== req.user.id) {
      return res.status(403).json({ error: "Agents can only view their assigned tickets" });
    }

    res.json(ticket);
  } catch (error) {
    next(error);
  }
});

// POST /api/tickets - Create a new ticket
router.post(
  "/tickets",
  authorize("tickets:create"),
  validateCreateTicket,
  async (req, res, next) => {
    try {
      const { title, description, status, priority, assigneeId, tags } = req.body;
      const bodyOrgId = cleanString(req.body.organizationId);

      const orgId = req.isPlatformUser
        ? bodyOrgId || req.user.organizationId
        : req.user.organizationId;

      if (!orgId) {
        return res.status(400).json({ error: "Organization is required" });
      }

      assertOrganizationAccess(req, orgId);
      await assertActiveOrganization(orgId);

      if (assigneeId) {
        const canAssign = await userHasPermission(req, "tickets:assign");
        if (!canAssign) {
          return res.status(403).json({ error: "You do not have permission to assign tickets" });
        }
        await assertAssignableMember(assigneeId, orgId);
      }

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
        createdById: req.user.id,
        tags: Array.isArray(tags) ? tags : [],
        createdAt: now,
        updatedAt: now,
      });

      res.status(201).json(newTicket);
    } catch (error) {
      next(error);
    }
  }
);

// PUT /api/tickets/:id - Edit ticket
router.put(
  "/tickets/:id",
  authorize("tickets:edit"),
  validateUpdateTicket,
  async (req, res, next) => {
    try {
      const id = cleanString(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "Invalid ticket id" });
      }

      const updates = req.body;
      const ticket = await Ticket.findOne({ id });
      if (!ticket) {
        return res.status(404).json({ error: "Ticket not found" });
      }

      assertOrganizationAccess(req, ticket.organizationId);

      if (updates.assigneeId !== undefined && updates.assigneeId !== ticket.assigneeId) {
        const canAssign = await userHasPermission(req, "tickets:assign");
        if (!canAssign) {
          return res.status(403).json({ error: "You do not have permission to assign tickets" });
        }
        if (updates.assigneeId) {
          await assertAssignableMember(updates.assigneeId, ticket.organizationId);
        }
      }

      if (updates.organizationId !== undefined && updates.organizationId !== ticket.organizationId) {
        if (!req.isPlatformUser) {
          return res.status(403).json({ error: "Only platform administrators can move tickets" });
        }
        const targetOrgId = cleanString(updates.organizationId);
        await assertActiveOrganization(targetOrgId);
        ticket.organizationId = targetOrgId;
      }

      if (updates.title !== undefined) ticket.title = updates.title.trim();
      if (updates.description !== undefined) ticket.description = updates.description.trim();
      if (updates.status !== undefined) ticket.status = updates.status;
      if (updates.priority !== undefined) ticket.priority = updates.priority;
      if (updates.assigneeId !== undefined) ticket.assigneeId = updates.assigneeId;
      if (updates.tags !== undefined) ticket.tags = updates.tags;

      ticket.updatedAt = new Date().toISOString();
      await ticket.save();

      res.json(ticket);
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /api/tickets/:id - Delete ticket
router.delete("/tickets/:id", authorize("tickets:delete"), async (req, res, next) => {
  try {
    const id = cleanString(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }

    const ticket = await Ticket.findOne({ id });
    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    assertOrganizationAccess(req, ticket.organizationId);
    await Ticket.deleteOne({ id });

    res.json({ success: true, message: "Ticket deleted successfully" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
