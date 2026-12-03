# FieldDesk Backend API

Express.js RESTful API with MongoDB Atlas integration for the **FieldDesk** Multi-Organization Ticket Management system.

---

## Features

- **Multi-Tenant Scoping & RBAC**: Automated scoping for platform roles (`super_admin`, `auditor`) vs organization roles (`org_admin`, `team_lead`, `agent`).
- **MongoDB Atlas Integration**: Mongoose schemas for `Organization`, `User`, `Ticket`, `Permission`, and `AgentPerformance`.
- **Dynamic Seeding**: Built-in seed script to populate initial sample trekking organizations, users, tickets, and permission matrices.
- **RESTful Endpoints**: Full CRUD operations for tickets, staff, organizations, permissions, and analytics.
- **Security & Hygiene**: Helmet security headers, CORS configuration, centralized error handling, and strict `.gitignore` rules preventing `.env` credential leaks.

---

## Directory Structure

```
fieldDesk/server/
├── .env                  # Sensitive credentials (IGNORED BY GIT)
├── .env.example          # Sanitized template for environment variables
├── .gitignore            # Git ignore rules protecting credentials & logs
├── package.json          # Node dependencies & scripts
├── src/
│   ├── config/
│   │   └── db.js         # Mongoose connection with MongoDB Atlas
│   ├── models/
│   │   ├── Organization.js
│   │   ├── User.js
│   │   ├── Ticket.js
│   │   ├── Permission.js
│   │   └── AgentPerformance.js
│   ├── middleware/
│   │   ├── scope.js       # Organization scoping & RBAC context extractor
│   │   └── errorHandler.js# Centralized error formatting
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/login, /api/users
│   │   ├── organizationRoutes.js # /api/organizations CRUD & member/ticket counts
│   │   ├── staffRoutes.js        # /api/staff cursor pagination & CRUD
│   │   ├── ticketRoutes.js       # /api/tickets cursor pagination & CRUD
│   │   ├── permissionRoutes.js   # /api/permissions get, update, toggle, reset
│   │   └── analyticsRoutes.js    # /api/analytics stats, trends, distribution, etc.
│   ├── seed/
│   │   └── seedData.js   # Database seed runner
│   └── index.js          # Express app entry point
```

---

## Quick Start

### 1. Install Dependencies
```bash
cd fieldDesk/server
npm install
```

### 2. Environment Setup
The `.env` file is already created in `fieldDesk/server/.env` with your MongoDB Atlas database URI:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.om1ol0x.mongodb.net
CLIENT_URL=http://localhost:3000
```
> **Security Note:** Never commit `.env` to Git. A sanitized `.env.example` is provided for reference.

### 3. Seed Database (Optional)
The server automatically seeds the database on first run if collections are empty. To force reset and re-seed:
```bash
npm run seed -- --force
```

### 4. Start the Server
- Development mode (with nodemon):
```bash
npm run dev
```
- Production mode:
```bash
npm start
```

Server runs on: [http://localhost:5000](http://localhost:5000)
Health check: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## API Reference

### Headers for Scoping & Role Simulation
| Header | Description | Example |
|---|---|---|
| `x-user-id` | ID of the acting user | `user-sa`, `user-oa-1` |
| `x-role` | User role | `super_admin`, `org_admin`, `team_lead`, `agent` |
| `x-organization-id` | Target organization ID (or `all`) | `org-everest`, `all` |

### Key Endpoints

| Resource | Method | Path | Description |
|---|---|---|---|
| **Health** | `GET` | `/api/health` | Service health status |
| **Auth** | `POST` | `/api/auth/login` | Authenticate / start session for user |
| **Users** | `GET` | `/api/users` | List active users |
| **Organizations** | `GET` | `/api/organizations` | List organizations with dynamic member & ticket counts |
| | `POST` | `/api/organizations` | Create new organization (Platform roles only) |
| | `PUT` | `/api/organizations/:id` | Update organization |
| | `DELETE` | `/api/organizations/:id` | Soft-archive organization |
| **Staff** | `GET` | `/api/staff` | Paginated staff list (`cursor`, `limit`, `organizationId`) |
| | `POST` | `/api/staff` | Create new staff member |
| | `PUT` | `/api/staff/:id` | Update staff details |
| | `DELETE` | `/api/staff/:id` | Remove staff member |
| **Tickets** | `GET` | `/api/tickets` | Paginated tickets (`cursor`, `limit`, `status`, `priority`, `assigneeId`) |
| | `POST` | `/api/tickets` | Create ticket |
| | `PUT` | `/api/tickets/:id` | Update ticket status / details |
| | `DELETE` | `/api/tickets/:id` | Delete ticket |
| **Permissions** | `GET` | `/api/permissions` | Get current role permission matrix |
| | `PUT` | `/api/permissions` | Update full permission matrix |
| | `PATCH` | `/api/permissions/toggle` | Toggle individual role permission |
| | `POST` | `/api/permissions/reset` | Reset permissions to defaults |
| **Analytics** | `GET` | `/api/analytics/stats` | KPI ticket statistics (open, inProgress, etc.) |
| | `GET` | `/api/analytics/trends` | 7-day created vs resolved trends |
| | `GET` | `/api/analytics/distribution`| Ticket status distribution chart data |
| | `GET` | `/api/analytics/org-breakdown`| Ticket count breakdown per organization |
| | `GET` | `/api/analytics/avg-resolution`| Average resolution time by priority |
| | `GET` | `/api/analytics/agent-performance`| Performance metrics for support agents |
| | `GET` | `/api/analytics/recent` | 8 most recently updated tickets |
