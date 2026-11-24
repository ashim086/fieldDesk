const Ticket = require("../models/Ticket");
const User = require("../models/User");

/**
 * Safely generates the next sequential ticket ID (e.g. tkt-019)
 * Finds the highest existing numeric ID to prevent duplicate collisions even if tickets were deleted.
 */
async function getNextTicketId() {
  const tickets = await Ticket.find({}, { id: 1 }).lean();
  let maxNum = 0;

  for (const t of tickets) {
    if (t.id && t.id.startsWith("tkt-")) {
      const num = parseInt(t.id.replace("tkt-", ""), 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  const nextNum = Math.max(maxNum + 1, tickets.length + 1);
  return `tkt-${String(nextNum).padStart(3, "0")}`;
}

/**
 * Safely generates the next sequential user ID (e.g. user-012)
 */
async function getNextUserId() {
  const users = await User.find({}, { id: 1 }).lean();
  let maxNum = 0;

  for (const u of users) {
    if (u.id && u.id.startsWith("user-")) {
      const rawNum = u.id.replace("user-", "");
      const num = parseInt(rawNum, 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  const nextNum = Math.max(maxNum + 1, users.length + 1);
  return `user-${String(nextNum).padStart(3, "0")}`;
}

module.exports = {
  getNextTicketId,
  getNextUserId,
};
