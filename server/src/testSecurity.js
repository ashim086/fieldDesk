require("dotenv").config();
const connectDB = require("./config/db");
const app = require("./index");

const PORT = 5002;

async function runTests() {
  const server = app.listen(PORT);
  console.log(`[Test Server] Running on http://localhost:${PORT}`);

  const baseUrl = `http://localhost:${PORT}/api`;
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  PASS: ${message}`);
      passed++;
    } else {
      console.error(`  FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200 && healthData.status === "ok", "Health endpoint responds 200 OK");

    // 2. NoSQL Injection attempt on login
    const nosqlRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: { $ne: null } }),
    });
    assert(nosqlRes.status === 400, "NoSQL injection object in login rejected with 400");

    // 3. Invalid email on staff creation
    const emailRes = await fetch(`${baseUrl}/staff`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-role": "super_admin",
      },
      body: JSON.stringify({
        name: "Test Staff",
        email: "not-an-email",
        role: "agent",
        organizationId: "org-everest",
      }),
    });
    assert(emailRes.status === 400, "Invalid email format on staff create rejected with 400");

    // 4. Whitespace title on ticket creation
    const wsTitleRes = await fetch(`${baseUrl}/tickets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-role": "super_admin",
      },
      body: JSON.stringify({
        title: "    ",
        organizationId: "org-everest",
      }),
    });
    assert(wsTitleRes.status === 400, "Whitespace-only title on ticket create rejected with 400");

    // 5. Invalid status on ticket creation
    const statusRes = await fetch(`${baseUrl}/tickets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-role": "super_admin",
      },
      body: JSON.stringify({
        title: "Valid Title",
        status: "invalid_status",
        organizationId: "org-everest",
      }),
    });
    assert(statusRes.status === 400, "Invalid status enum on ticket create rejected with 400");

    // 6. Overlong description (>5000 chars) blocked
    const longDescRes = await fetch(`${baseUrl}/tickets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-role": "super_admin",
      },
      body: JSON.stringify({
        title: "Valid Title",
        description: "A".repeat(5001),
        organizationId: "org-everest",
      }),
    });
    assert(longDescRes.status === 400, "Overlong description (>5000 chars) rejected with 400");

    // 7. Malformed slug on organization create
    const slugRes = await fetch(`${baseUrl}/organizations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-role": "super_admin",
      },
      body: JSON.stringify({
        name: "Bad Slug Org",
        slug: "INVALID SLUG WITH SPACES!",
        description: "Valid description",
      }),
    });
    assert(slugRes.status === 400, "Malformed organization slug rejected with 400");

    // 8. Valid ticket creation with collision-free sequential ID
    const validTicketRes = await fetch(`${baseUrl}/tickets`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-role": "super_admin",
      },
      body: JSON.stringify({
        title: "Automated Security Test Ticket",
        description: "Testing sequential ID generation",
        priority: "medium",
        organizationId: "org-everest",
      }),
    });
    const ticketData = await validTicketRes.json();
    assert(
      validTicketRes.status === 201 && ticketData.id && ticketData.id.startsWith("tkt-"),
      `Valid ticket created successfully with ID: ${ticketData.id}`
    );

    // 9. Cleanup ticket
    if (ticketData.id) {
      const delRes = await fetch(`${baseUrl}/tickets/${ticketData.id}`, {
        method: "DELETE",
        headers: { "x-role": "super_admin" },
      });
      assert(delRes.status === 200, "Created test ticket cleaned up successfully");
    }

    console.log(`\nTest Summary: ${passed} passed, ${failed} failed.`);
  } catch (err) {
    console.error("Test execution error:", err);
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

connectDB().then(() => runTests());
