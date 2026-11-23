const express = require("express");
const router = express.Router();
const Ticket = require("../models/Ticket");
const Organization = require("../models/Organization");
const User = require("../models/User");
const AgentPerformance = require("../models/AgentPerformance");

// Helper to get scoped ticket query
async function getScopedTicketFilter(req) {
  const { isPlatformScope, organizationId, role, userId } = req.userScope;
  const activeOrgs = await Organization.find({ isActive: true }).select("id");
  const activeOrgIds = activeOrgs.map((o) => o.id);

  const filter = {
    organizationId: { $in: activeOrgIds },
  };

  if (req.query.organizationId && req.query.organizationId !== "all") {
    filter.organizationId = req.query.organizationId;
  } else if (!isPlatformScope) {
    filter.organizationId = organizationId;
  }

  if (role === "agent") {
    filter.assigneeId = userId;
  }

  return filter;
}

// GET /api/analytics/stats
router.get("/analytics/stats", async (req, res, next) => {
  try {
    const filter = await getScopedTicketFilter(req);
    const tickets = await Ticket.find(filter);

    const stats = {
      total: tickets.length,
      open: tickets.filter((t) => t.status === "open").length,
      inProgress: tickets.filter((t) => t.status === "in_progress").length,
      resolved: tickets.filter((t) => t.status === "resolved").length,
      closed: tickets.filter((t) => t.status === "closed").length,
      critical: tickets.filter((t) => t.priority === "critical").length,
      high: tickets.filter((t) => t.priority === "high").length,
      medium: tickets.filter((t) => t.priority === "medium").length,
      low: tickets.filter((t) => t.priority === "low").length,
    };

    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/trends
router.get("/analytics/trends", async (req, res, next) => {
  try {
    const filter = await getScopedTicketFilter(req);
    const tickets = await Ticket.find(filter);

    if (tickets.length === 0) {
      return res.json([]);
    }

    const MS_PER_DAY = 24 * 60 * 60 * 1000;
    const latestTime = Math.max(
      ...tickets.map((t) => new Date(t.createdAt).getTime())
    );
    const latestDate = new Date(latestTime);
    const startOfLatest = new Date(
      latestDate.getFullYear(),
      latestDate.getMonth(),
      latestDate.getDate()
    );

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startOfLatest.getTime() - (6 - index) * MS_PER_DAY);
      return {
        date,
        key: date.toISOString().slice(0, 10),
      };
    });

    const isResolved = (t) => t.status === "resolved" || t.status === "closed";

    const trends = days.map((day) => ({
      date: day.date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      created: tickets.filter((t) => t.createdAt.slice(0, 10) === day.key).length,
      resolved: tickets.filter(
        (t) => isResolved(t) && t.updatedAt.slice(0, 10) === day.key
      ).length,
    }));

    res.json(trends);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/distribution
router.get("/analytics/distribution", async (req, res, next) => {
  try {
    const filter = await getScopedTicketFilter(req);
    const tickets = await Ticket.find(filter);

    const openCount = tickets.filter((t) => t.status === "open").length;
    const inProgressCount = tickets.filter((t) => t.status === "in_progress").length;
    const resolvedCount = tickets.filter((t) => t.status === "resolved").length;
    const closedCount = tickets.filter((t) => t.status === "closed").length;

    res.json([
      { name: "Open", value: openCount, color: "hsl(var(--chart-1))" },
      { name: "In Progress", value: inProgressCount, color: "hsl(var(--chart-2))" },
      { name: "Resolved", value: resolvedCount, color: "hsl(var(--chart-3))" },
      { name: "Closed", value: closedCount, color: "hsl(var(--chart-4))" },
    ]);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/org-breakdown
router.get("/analytics/org-breakdown", async (req, res, next) => {
  try {
    const filter = await getScopedTicketFilter(req);
    const tickets = await Ticket.find(filter);
    const organizations = await Organization.find({ isActive: true });

    const breakdown = organizations
      .filter((org) =>
        req.userScope.isPlatformScope && !req.userScope.organizationId
          ? true
          : org.id === req.userScope.organizationId
      )
      .map((org) => ({
        orgName: org.name,
        count: tickets.filter((t) => t.organizationId === org.id).length,
      }))
      .filter((item) => item.count > 0);

    res.json(breakdown);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/avg-resolution
router.get("/analytics/avg-resolution", async (req, res, next) => {
  try {
    const filter = await getScopedTicketFilter(req);
    filter.status = { $in: ["resolved", "closed"] };

    const tickets = await Ticket.find(filter);

    const priorities = [
      { key: "critical", label: "Critical" },
      { key: "high", label: "High" },
      { key: "medium", label: "Medium" },
      { key: "low", label: "Low" },
    ];

    const result = priorities.map(({ key, label }) => {
      const priorityTickets = tickets.filter((t) => t.priority === key);
      const totalHours = priorityTickets.reduce((sum, t) => {
        const created = new Date(t.createdAt).getTime();
        const updated = new Date(t.updatedAt).getTime();
        return sum + Math.max(0, updated - created) / (60 * 60 * 1000);
      }, 0);

      return {
        priority: label,
        hours:
          priorityTickets.length > 0
            ? Math.round(totalHours / priorityTickets.length)
            : 0,
      };
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/agent-performance
router.get("/analytics/agent-performance", async (req, res, next) => {
  try {
    const { isPlatformScope, organizationId } = req.userScope;
    const userFilter = { role: "agent", isActive: true };

    if (!isPlatformScope) {
      userFilter.organizationId = organizationId;
    } else if (req.query.organizationId && req.query.organizationId !== "all") {
      userFilter.organizationId = req.query.organizationId;
    }

    const agents = await User.find(userFilter);
    const agentIds = agents.map((a) => a.id);

    const performanceRecords = await AgentPerformance.find({
      userId: { $in: agentIds },
    });

    res.json(performanceRecords);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/recent
router.get("/analytics/recent", async (req, res, next) => {
  try {
    const filter = await getScopedTicketFilter(req);
    const tickets = await Ticket.find(filter)
      .sort({ updatedAt: -1 })
      .limit(8);

    res.json(tickets);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
