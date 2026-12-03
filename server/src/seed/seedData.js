require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Organization = require("../models/Organization");
const User = require("../models/User");
const Ticket = require("../models/Ticket");
const Permission = require("../models/Permission");
const AgentPerformance = require("../models/AgentPerformance");
const bcrypt = require("bcryptjs");
const { defaultPermissionsMap } = require("../lib/permissions");

const SEED_PASSWORD = process.env.SEED_PASSWORD || "Password123!";

const organizationsData = [
  {
    id: "org-everest",
    name: "Everest Trek Expeditions",
    slug: "everest-trek",
    description: "Premium trekking expeditions to Everest Base Camp and surrounding regions in the Khumbu Valley.",
    createdAt: "2024-01-15T00:00:00Z",
    isActive: true,
    archivedAt: null,
  },
  {
    id: "org-annapurna",
    name: "Annapurna Rescue Ops",
    slug: "annapurna-rescue",
    description: "Mountain rescue operations and safety management throughout the Annapurna Conservation Area.",
    createdAt: "2024-03-01T00:00:00Z",
    isActive: true,
    archivedAt: null,
  },
  {
    id: "org-kathmandu",
    name: "Kathmandu Valley Tours",
    slug: "kathmandu-tours",
    description: "Cultural heritage tours and city expeditions across the Kathmandu Valley's UNESCO sites.",
    createdAt: "2024-06-20T00:00:00Z",
    isActive: true,
    archivedAt: null,
  },
];

const usersData = [
  {
    id: "user-sa",
    name: "Ashim Thapa",
    email: "ashim@fielddesk.io",
    avatar: "AT",
    role: "super_admin",
    organizationId: null,
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "user-aud",
    name: "Inspector Sharma",
    email: "inspector@fielddesk.io",
    avatar: "IS",
    role: "auditor",
    organizationId: null,
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "user-oa-1",
    name: "Raj Thapa",
    email: "raj@everest.fielddesk.io",
    avatar: "RT",
    role: "org_admin",
    organizationId: "org-everest",
    isActive: true,
    createdAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "user-tl-1",
    name: "Maya Gurung",
    email: "maya@everest.fielddesk.io",
    avatar: "MG",
    role: "team_lead",
    organizationId: "org-everest",
    isActive: true,
    createdAt: "2024-01-15T00:00:00Z",
  },
  {
    id: "user-ag-1",
    name: "Pemba Sherpa",
    email: "pemba@everest.fielddesk.io",
    avatar: "PS",
    role: "agent",
    organizationId: "org-everest",
    isActive: true,
    createdAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "user-oa-2",
    name: "Sita Adhikari",
    email: "sita@annapurna.fielddesk.io",
    avatar: "SA",
    role: "org_admin",
    organizationId: "org-annapurna",
    isActive: true,
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "user-tl-2",
    name: "Arun Basnet",
    email: "arun@annapurna.fielddesk.io",
    avatar: "AB",
    role: "team_lead",
    organizationId: "org-annapurna",
    isActive: true,
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "user-ag-2",
    name: "Laxmi Tamang",
    email: "laxmi@annapurna.fielddesk.io",
    avatar: "LT",
    role: "agent",
    organizationId: "org-annapurna",
    isActive: true,
    createdAt: "2024-03-15T00:00:00Z",
  },
  {
    id: "user-oa-3",
    name: "Deepak Poudel",
    email: "deepak@kathmandu.fielddesk.io",
    avatar: "DP",
    role: "org_admin",
    organizationId: "org-kathmandu",
    isActive: true,
    createdAt: "2024-06-20T00:00:00Z",
  },
  {
    id: "user-tl-3",
    name: "Nisha KC",
    email: "nisha@kathmandu.fielddesk.io",
    avatar: "NK",
    role: "team_lead",
    organizationId: "org-kathmandu",
    isActive: true,
    createdAt: "2024-06-20T00:00:00Z",
  },
  {
    id: "user-ag-3",
    name: "Kiran Rai",
    email: "kiran@kathmandu.fielddesk.io",
    avatar: "KR",
    role: "agent",
    organizationId: "org-kathmandu",
    isActive: true,
    createdAt: "2024-07-01T00:00:00Z",
  },
];

const ticketsData = [
  {
    id: "tkt-001",
    title: "Lost climbing permits for EBC trek",
    description: "Group of 4 trekkers lost their permits en route to Everest Base Camp. Need urgent replacement documentation.",
    status: "open",
    priority: "high",
    organizationId: "org-everest",
    assigneeId: "user-ag-1",
    createdById: "user-tl-1",
    createdAt: "2026-07-08T09:00:00Z",
    updatedAt: "2026-07-08T09:00:00Z",
    tags: ["permits", "urgent"],
  },
  {
    id: "tkt-002",
    title: "Altitude sickness kit replenishment",
    description: "First aid stations at Namche Bazaar and Dingboche need altitude sickness medication restock before next season.",
    status: "in_progress",
    priority: "medium",
    organizationId: "org-everest",
    assigneeId: "user-ag-1",
    createdById: "user-oa-1",
    createdAt: "2026-07-05T14:00:00Z",
    updatedAt: "2026-07-07T10:00:00Z",
    tags: ["supplies", "medical"],
  },
  {
    id: "tkt-003",
    title: "Sherpa guide certification renewal",
    description: "Five guides need their Wilderness First Responder certification renewed before October season.",
    status: "open",
    priority: "low",
    organizationId: "org-everest",
    assigneeId: null,
    createdById: "user-tl-1",
    createdAt: "2026-07-01T08:00:00Z",
    updatedAt: "2026-07-01T08:00:00Z",
    tags: ["training", "certification"],
  },
  {
    id: "tkt-004",
    title: "Weather station maintenance at Kala Patthar",
    description: "Automated weather station at 5,545m reporting intermittent data. Needs technical inspection.",
    status: "resolved",
    priority: "high",
    organizationId: "org-everest",
    assigneeId: "user-ag-1",
    createdById: "user-oa-1",
    createdAt: "2026-06-28T11:00:00Z",
    updatedAt: "2026-07-02T16:00:00Z",
    tags: ["equipment", "weather"],
  },
  {
    id: "tkt-005",
    title: "Portable oxygen cylinder inventory",
    description: "Annual inventory check and refill of portable oxygen cylinders for high-altitude emergencies.",
    status: "closed",
    priority: "medium",
    organizationId: "org-everest",
    assigneeId: "user-tl-1",
    createdById: "user-oa-1",
    createdAt: "2026-06-15T10:00:00Z",
    updatedAt: "2026-06-25T14:00:00Z",
    tags: ["inventory", "safety"],
  },
  {
    id: "tkt-006",
    title: "Trail damage assessment after monsoon",
    description: "Assessment report needed for trail damage on the route to Everest Base Camp after heavy monsoon rains.",
    status: "in_progress",
    priority: "high",
    organizationId: "org-everest",
    assigneeId: "user-tl-1",
    createdById: "user-oa-1",
    createdAt: "2026-07-10T07:00:00Z",
    updatedAt: "2026-07-12T09:00:00Z",
    tags: ["trails", "monsoon", "assessment"],
  },
  {
    id: "tkt-007",
    title: "Missing climber near Annapurna Base Camp",
    description: "Solo trekker last seen at ABC on July 9. Search and rescue coordination required with local authorities.",
    status: "open",
    priority: "critical",
    organizationId: "org-annapurna",
    assigneeId: "user-ag-2",
    createdById: "user-tl-2",
    createdAt: "2026-07-11T06:30:00Z",
    updatedAt: "2026-07-11T06:30:00Z",
    tags: ["rescue", "critical", "missing-person"],
  },
  {
    id: "tkt-008",
    title: "Helicopter landing pad inspection",
    description: "Annual safety inspection of helipad at Annapurna Base Camp helipad needs to be completed before peak season.",
    status: "in_progress",
    priority: "high",
    organizationId: "org-annapurna",
    assigneeId: "user-ag-2",
    createdById: "user-oa-2",
    createdAt: "2026-07-06T09:00:00Z",
    updatedAt: "2026-07-09T11:00:00Z",
    tags: ["safety", "infrastructure"],
  },
  {
    id: "tkt-009",
    title: "Radio communication equipment upgrade",
    description: "Request for upgraded satellite radios for the Annapurna circuit trail checkpoints.",
    status: "open",
    priority: "medium",
    organizationId: "org-annapurna",
    assigneeId: null,
    createdById: "user-tl-2",
    createdAt: "2026-07-03T13:00:00Z",
    updatedAt: "2026-07-03T13:00:00Z",
    tags: ["equipment", "communication"],
  },
  {
    id: "tkt-010",
    title: "Tea house registration drive",
    description: "Outreach program to register all tea houses along the Annapurna circuit with our safety certification program.",
    status: "resolved",
    priority: "low",
    organizationId: "org-annapurna",
    assigneeId: "user-tl-2",
    createdById: "user-oa-2",
    createdAt: "2026-06-20T10:00:00Z",
    updatedAt: "2026-07-05T15:00:00Z",
    tags: ["outreach", "safety"],
  },
  {
    id: "tkt-011",
    title: "Avalanche risk assessment - Tilicho Lake",
    description: "Request for avalanche risk assessment on the Tilicho Lake section of the Annapurna circuit.",
    status: "closed",
    priority: "high",
    organizationId: "org-annapurna",
    assigneeId: "user-ag-2",
    createdById: "user-oa-2",
    createdAt: "2026-06-10T08:00:00Z",
    updatedAt: "2026-06-25T17:00:00Z",
    tags: ["assessment", "avalanche", "safety"],
  },
  {
    id: "tkt-012",
    title: "Portable toilet maintenance at Poon Hill",
    description: "Portable toilet facilities at Poon Hill viewpoint need servicing and restocking.",
    status: "in_progress",
    priority: "low",
    organizationId: "org-annapurna",
    assigneeId: "user-ag-2",
    createdById: "user-tl-2",
    createdAt: "2026-07-08T07:00:00Z",
    updatedAt: "2026-07-10T08:00:00Z",
    tags: ["facilities", "hygiene"],
  },
  {
    id: "tkt-013",
    title: "New tour itinerary: Patan Heritage Walk",
    description: "Develop and approve a new half-day walking tour covering Patan Durbar Square, Golden Temple, and local workshops.",
    status: "open",
    priority: "medium",
    organizationId: "org-kathmandu",
    assigneeId: "user-ag-3",
    createdById: "user-oa-3",
    createdAt: "2026-07-09T09:00:00Z",
    updatedAt: "2026-07-09T09:00:00Z",
    tags: ["itinerary", "development"],
  },
  {
    id: "tkt-014",
    title: "Guide language proficiency test scheduling",
    description: "Schedule French and Mandarin language proficiency tests for 8 guides ahead of autumn season.",
    status: "in_progress",
    priority: "high",
    organizationId: "org-kathmandu",
    assigneeId: "user-ag-3",
    createdById: "user-tl-3",
    createdAt: "2026-07-07T11:00:00Z",
    updatedAt: "2026-07-09T14:00:00Z",
    tags: ["training", "guides", "languages"],
  },
  {
    id: "tkt-015",
    title: "Tourist information kiosk supplies",
    description: "Order updated maps, brochures, and promotional materials for the Thamel tourist information kiosk.",
    status: "open",
    priority: "low",
    organizationId: "org-kathmandu",
    assigneeId: null,
    createdById: "user-tl-3",
    createdAt: "2026-07-05T10:00:00Z",
    updatedAt: "2026-07-05T10:00:00Z",
    tags: ["supplies", "promotion"],
  },
  {
    id: "tkt-016",
    title: "Monastery visit protocol update",
    description: "Update visitor conduct guidelines for Boudhanath and Swayambhunath monastery visits to respect local customs.",
    status: "resolved",
    priority: "medium",
    organizationId: "org-kathmandu",
    assigneeId: "user-tl-3",
    createdById: "user-oa-3",
    createdAt: "2026-06-25T14:00:00Z",
    updatedAt: "2026-07-02T11:00:00Z",
    tags: ["protocol", "culture"],
  },
  {
    id: "tkt-017",
    title: "Vehicle fleet maintenance scheduling",
    description: "Schedule biannual maintenance for the 4-vehicle fleet used for airport pickups and day tours.",
    status: "closed",
    priority: "medium",
    organizationId: "org-kathmandu",
    assigneeId: "user-ag-3",
    createdById: "user-oa-3",
    createdAt: "2026-06-15T09:00:00Z",
    updatedAt: "2026-06-28T16:00:00Z",
    tags: ["vehicles", "maintenance"],
  },
  {
    id: "tkt-018",
    title: "Peak season booking system stress test",
    description: "Performance test needed for the online booking system ahead of October-November peak season.",
    status: "in_progress",
    priority: "high",
    organizationId: "org-kathmandu",
    assigneeId: "user-tl-3",
    createdById: "user-oa-3",
    createdAt: "2026-07-11T08:00:00Z",
    updatedAt: "2026-07-12T10:00:00Z",
    tags: ["technical", "booking", "peak-season"],
  },
];

const agentPerformanceSeed = [
  { userId: "user-ag-1", agentName: "Pemba Sherpa", assignedCount: 6, resolvedCount: 4, avgResolutionHours: 28 },
  { userId: "user-ag-2", agentName: "Laxmi Tamang", assignedCount: 5, resolvedCount: 3, avgResolutionHours: 36 },
  { userId: "user-ag-3", agentName: "Kiran Rai", assignedCount: 4, resolvedCount: 2, avgResolutionHours: 42 },
];

async function ensureSeedCredentials() {
  const seedHash = await bcrypt.hash(SEED_PASSWORD, 12);
  let migrated = 0;

  for (const seedUser of usersData) {
    const existing = await User.findOne({ email: seedUser.email }).select("+passwordHash");
    if (existing && !existing.passwordHash) {
      await User.updateOne(
        { id: existing.id },
        { $set: { passwordHash: seedHash } },
        { runValidators: false }
      );
      migrated += 1;
    }
  }

  if (migrated > 0) {
    console.log(`[Seed] Added login credentials to ${migrated} existing users.`);
  }

  return seedHash;
}

async function seedDatabase(force = false) {
  try {
    const seedHash = await ensureSeedCredentials();
    const orgCount = await Organization.countDocuments();
    if (orgCount > 0 && !force) {
      console.log(`[Seed] Database already populated (${orgCount} organizations found). Skipping.`);
      return;
    }

    console.log(`[Seed] Seeding database (force: ${force})...`);

    // Clear existing collections if force
    if (force) {
      await Organization.deleteMany({});
      await User.deleteMany({});
      await Ticket.deleteMany({});
      await Permission.deleteMany({});
      await AgentPerformance.deleteMany({});
      console.log("[Seed] Cleared existing collections.");
    }

    // Insert organizations
    await Organization.insertMany(organizationsData);
    console.log(`[Seed] Inserted ${organizationsData.length} organizations.`);

    // Insert users with hashed passwords
    await User.insertMany(
      usersData.map((user) => ({ ...user, passwordHash: seedHash }))
    );
    console.log(`[Seed] Inserted ${usersData.length} users.`);

    // Insert tickets
    await Ticket.insertMany(ticketsData);
    console.log(`[Seed] Inserted ${ticketsData.length} tickets.`);

    // Insert permissions
    const permissionDocs = Object.entries(defaultPermissionsMap).map(([role, permissions]) => ({
      role,
      permissions,
    }));
    await Permission.insertMany(permissionDocs);
    console.log(`[Seed] Inserted ${permissionDocs.length} role permissions.`);

    // Insert agent performance
    await AgentPerformance.insertMany(agentPerformanceSeed);
    console.log(`[Seed] Inserted ${agentPerformanceSeed.length} agent performance records.`);

    console.log("[Seed] Seeding completed successfully!");
  } catch (error) {
    console.error(`[Seed] Error during seeding: ${error.message}`);
    throw error;
  }
}

// Standalone execution
if (require.main === module) {
  const force = process.argv.includes("--force") || process.argv.includes("-f");
  connectDB()
    .then(() => seedDatabase(force))
    .then(() => {
      console.log("[Seed] Process exiting cleanly.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("[Seed] Process failed:", err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, defaultPermissionsMap };
