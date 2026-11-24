const ROLES = ["super_admin", "auditor", "org_admin", "team_lead", "agent"];
const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"];
const TICKET_PRIORITIES = ["low", "medium", "high", "critical"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Helper to ensure a value is a clean string (prevent NoSQL injection where object is passed)
 */
function cleanString(val) {
  if (typeof val !== "string") return null;
  return val.trim();
}

/**
 * Validate and sanitize login request
 */
function validateLogin(req, res, next) {
  const userId = cleanString(req.body.userId);
  if (!userId) {
    return res.status(400).json({ error: "Valid userId string is required" });
  }
  if (userId.length > 50) {
    return res.status(400).json({ error: "userId is too long" });
  }
  req.body.userId = userId;
  next();
}

/**
 * Validate ticket creation
 */
function validateCreateTicket(req, res, next) {
  const { title, description, status, priority, organizationId, assigneeId, tags } = req.body;

  const cleanTitle = cleanString(title);
  if (!cleanTitle || cleanTitle.length < 1) {
    return res.status(400).json({ error: "Title is required and cannot be empty" });
  }
  if (cleanTitle.length > 200) {
    return res.status(400).json({ error: "Title cannot exceed 200 characters" });
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      return res.status(400).json({ error: "Description must be a string" });
    }
    if (description.length > 5000) {
      return res.status(400).json({ error: "Description cannot exceed 5000 characters" });
    }
  }

  if (status && !TICKET_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${TICKET_STATUSES.join(", ")}` });
  }

  if (priority && !TICKET_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority. Must be one of: ${TICKET_PRIORITIES.join(", ")}` });
  }

  if (organizationId !== undefined && typeof organizationId !== "string") {
    return res.status(400).json({ error: "organizationId must be a string" });
  }

  if (assigneeId !== undefined && assigneeId !== null && typeof assigneeId !== "string") {
    return res.status(400).json({ error: "assigneeId must be a string or null" });
  }

  if (tags !== undefined) {
    if (!Array.isArray(tags)) {
      return res.status(400).json({ error: "Tags must be an array of strings" });
    }
    if (tags.length > 20) {
      return res.status(400).json({ error: "Cannot provide more than 20 tags" });
    }
    for (const tag of tags) {
      if (typeof tag !== "string" || tag.length > 50) {
        return res.status(400).json({ error: "Each tag must be a string of at most 50 characters" });
      }
    }
  }

  req.body.title = cleanTitle;
  if (description) req.body.description = description.trim();
  next();
}

/**
 * Validate ticket update
 */
function validateUpdateTicket(req, res, next) {
  const { title, description, status, priority, assigneeId, tags } = req.body;

  if (title !== undefined) {
    const cleanTitle = cleanString(title);
    if (!cleanTitle) {
      return res.status(400).json({ error: "Title cannot be empty" });
    }
    if (cleanTitle.length > 200) {
      return res.status(400).json({ error: "Title cannot exceed 200 characters" });
    }
    req.body.title = cleanTitle;
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      return res.status(400).json({ error: "Description must be a string" });
    }
    if (description.length > 5000) {
      return res.status(400).json({ error: "Description cannot exceed 5000 characters" });
    }
    req.body.description = description.trim();
  }

  if (status !== undefined && !TICKET_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${TICKET_STATUSES.join(", ")}` });
  }

  if (priority !== undefined && !TICKET_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority. Must be one of: ${TICKET_PRIORITIES.join(", ")}` });
  }

  if (assigneeId !== undefined && assigneeId !== null && typeof assigneeId !== "string") {
    return res.status(400).json({ error: "assigneeId must be a string or null" });
  }

  if (tags !== undefined) {
    if (!Array.isArray(tags)) {
      return res.status(400).json({ error: "Tags must be an array of strings" });
    }
    if (tags.length > 20) {
      return res.status(400).json({ error: "Cannot provide more than 20 tags" });
    }
  }

  next();
}

/**
 * Validate staff creation
 */
function validateCreateStaff(req, res, next) {
  const { name, email, role, organizationId } = req.body;

  const cleanName = cleanString(name);
  if (!cleanName || cleanName.length < 1) {
    return res.status(400).json({ error: "Name is required" });
  }
  if (cleanName.length > 100) {
    return res.status(400).json({ error: "Name cannot exceed 100 characters" });
  }

  const cleanEmail = cleanString(email)?.toLowerCase();
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ error: "A valid email address is required" });
  }
  if (cleanEmail.length > 255) {
    return res.status(400).json({ error: "Email cannot exceed 255 characters" });
  }

  if (!role || !ROLES.includes(role)) {
    return res.status(400).json({ error: `Invalid role. Must be one of: ${ROLES.join(", ")}` });
  }

  req.body.name = cleanName;
  req.body.email = cleanEmail;
  next();
}

/**
 * Validate staff update
 */
function validateUpdateStaff(req, res, next) {
  const { name, email, role } = req.body;

  if (name !== undefined) {
    const cleanName = cleanString(name);
    if (!cleanName) {
      return res.status(400).json({ error: "Name cannot be empty" });
    }
    if (cleanName.length > 100) {
      return res.status(400).json({ error: "Name cannot exceed 100 characters" });
    }
    req.body.name = cleanName;
  }

  if (email !== undefined) {
    const cleanEmail = cleanString(email)?.toLowerCase();
    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: "A valid email address is required" });
    }
    if (cleanEmail.length > 255) {
      return res.status(400).json({ error: "Email cannot exceed 255 characters" });
    }
    req.body.email = cleanEmail;
  }

  if (role !== undefined && !ROLES.includes(role)) {
    return res.status(400).json({ error: `Invalid role. Must be one of: ${ROLES.join(", ")}` });
  }

  next();
}

/**
 * Validate organization creation
 */
function validateCreateOrg(req, res, next) {
  const { name, slug, description } = req.body;

  const cleanName = cleanString(name);
  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: "Name must be at least 2 characters long" });
  }
  if (cleanName.length > 100) {
    return res.status(400).json({ error: "Name cannot exceed 100 characters" });
  }

  const cleanSlug = cleanString(slug)?.toLowerCase();
  if (!cleanSlug || !SLUG_REGEX.test(cleanSlug)) {
    return res.status(400).json({ error: "Slug must contain only lowercase letters, numbers, and hyphens" });
  }
  if (cleanSlug.length < 2 || cleanSlug.length > 50) {
    return res.status(400).json({ error: "Slug must be between 2 and 50 characters" });
  }

  if (description !== undefined && typeof description === "string" && description.length > 1000) {
    return res.status(400).json({ error: "Description cannot exceed 1000 characters" });
  }

  req.body.name = cleanName;
  req.body.slug = cleanSlug;
  if (description) req.body.description = description.trim();
  next();
}

module.exports = {
  validateLogin,
  validateCreateTicket,
  validateUpdateTicket,
  validateCreateStaff,
  validateUpdateStaff,
  validateCreateOrg,
  cleanString,
};
