# FieldDesk — Multi-Organization Ticket Dashboard

A frontend dashboard for managing support tickets across multiple trekking and expedition organizations. Built as a client-side simulated application with mock data — no backend required.

**Repository:** [github.com/ashim086/fieldDesk](https://github.com/ashim086/fieldDesk)
**Deployed:** [field-hgn.vercel.app](https://field-hgn.vercel.app/)

## Screenshots

| Session Simulator | Dashboard |
|---|---|
| ![Session](public/Session.png) | ![Dashboard](public/Dashboard.png) |
| **Ticket Management** | **Permission Matrix** |
| ![Tickets](public/ticket.png) | ![Permissions](public/Permission.png) |

## Tech Stack

| Library | Purpose |
|---------|---------|
| **Next.js 16.2.10 (App Router)** | React framework with SSR, file-based routing, and Turbopack. Chosen over Create React App for its modern routing model, built-in TypeScript support, and superior DX. |
| **React 19** | UI library. Latest stable. |
| **TypeScript** | Type safety across the entire codebase. |
| **Tailwind CSS v4** | Utility-first styling with the new CSS-first configuration. |
| **shadcn/ui (Base UI)** | Accessible component primitives. Uses @base-ui/react instead of Radix. |
| **Zustand** | Lightweight state management for session, permissions, organization, and UI state. Chosen for its minimal boilerplate, no providers needed, and direct store access outside React components (e.g., in hooks and API layers). |
| **TanStack Query v5** | Server-state caching, request deduplication, automatic refetching, and loading/error state management. Each feature's hooks use query keys scoped by organization and role to ensure cache isolation. |
| **TanStack Table v8** | Headless table with cursor-based pagination, sorting, and extensible rendering. Built once as a reusable `DataTable` component in `src/components/tables/data-table.tsx` and used across tickets, staff, and organizations. |
| **React Hook Form + Zod** | Form state management with schema validation. Used for ticket create/edit, staff create/edit, and organization forms. |
| **Chart.js + react-chartjs-2** | Analytics dashboard: line, bar, doughnut, and horizontal bar charts. |
| **@dnd-kit** | Kanban board drag-and-drop for ticket status transitions. |
| **Lucide React** | Icon library. |
| **date-fns** | Date formatting. |
| **sonner** | Toast notifications. |
| **next-themes** | Dark/light theme toggle. |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Auth layout group (login redirect)
│   ├── (dashboard)/        # Dashboard layout group (sidebar + navbar)
│   │   ├── dashboard/      # Dashboard home (KPI overview)
│   │   ├── tickets/        # Ticket list + [ticketId] detail
│   │   ├── organizations/  # Organization grid + [slug] detail
│   │   ├── staff/          # Staff management
│   │   ├── analytics/      # Analytics dashboard
│   │   └── permissions/    # Permission matrix management
│   ├── page.tsx            # Session simulator landing page
│   └── providers.tsx       # Client providers (Query, Theme, Session)
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── common/             # Reusable components (EmptyState, ErrorState, LoadingSkeleton, RestrictedState, ConfirmDialog, PageHeader, UserSwitcher, OrganizationSwitcher)
│   ├── layout/             # Sidebar, Navbar
│   ├── permissions/        # PermissionGate, PermissionPageGate, PermissionMatrix
│   ├── tables/             # Reusable DataTable with cursor pagination
│   └── cards/              # DashboardCard
├── features/               # Feature modules (each owns its types, API, hooks, components)
│   ├── auth/               # Session simulation, login
│   ├── tickets/            # Ticket CRUD, table, Kanban, filters, InlineSelect
│   ├── organizations/      # Organization directory, detail, form
│   ├── staff/              # Staff CRUD
│   ├── analytics/          # Charts, KPIs, activity feed
│   └── permissions/        # Permission management
├── services/
│   ├── storage.ts          # In-memory data store (single source of truth)
│   └── delay.ts            # Simulated network delay
├── store/                  # Zustand stores (session, permission, organization, UI)
├── lib/                    # Shared utilities
│   ├── permission-engine.ts # Single permission check function
│   ├── organization-filter.ts # Organization scoping logic
│   ├── route-guard.ts      # Route-level permission checks
│   ├── chart-setup.ts      # Chart.js registration
│   └── constants.ts        # NAV_ITEMS, APP_NAME
├── hooks/                  # Reusable hooks (usePermission, useOrganization, useSession, useRole)
├── data/                   # Seed data (users, organizations, tickets, permissions, analytics)
└── types/                  # Shared TypeScript types (user, ticket, organization, permission)
```

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables or backend required — all data is mock data served from an in-memory store.

## Session Simulation

FieldDesk has no real authentication. Instead, the landing page (`/`) lets you pick a user session:

1. **Select a role** — Super Admin, Auditor, Org Admin, Team Lead, or Agent.
2. **Select an organization** (for platform roles) — "All Organizations" or a specific org. For org-specific roles, the org is pre-selected.
3. **Click "Start Session"** — logs in as the first matching user for that role + org.

### Switching Users Mid-Session

Use the **UserSwitcher** dropdown in the navbar (labeled "Session:") to switch to any other user at any time. The UI immediately re-scopes to the new user's role and organization.

### Signing Out

Click the avatar in the top-right navbar → **Sign out** returns you to the session simulator at `/`.

## Roles & Permissions

### Default Access Model

| Role | Access |
|------|--------|
| **Super Admin** | Full access across all organizations. Can manage permissions, organizations, staff, tickets, and view analytics. |
| **Auditor** | Read-only access across all organizations. Can view tickets, staff, organizations, and analytics. Cannot create, edit, assign, or delete anything. |
| **Org Admin** | Full ticket and staff management within their organization. Can create, edit, assign, and delete tickets. Can manage staff. Can view analytics for their org. |
| **Team Lead** | Manages tickets (create, edit, assign) within their organization. Views staff and analytics. Cannot delete tickets or manage staff. |
| **Agent** | Works only with tickets assigned to them. Can view and create tickets. Limited actions. |

### Managing Permissions

Navigate to **Permissions** in the sidebar. The permission matrix shows all roles as columns and all permissions as rows:

- **Tickets**: View, Create, Edit, Assign, Delete
- **Staff**: View, Manage
- **Organizations**: View, Manage
- **Analytics**: View
- **Permissions**: View, Manage
- **Settings**: View

Toggle any checkbox to grant or revoke that permission for that role. **Changes take effect immediately** across the entire application — navigation items, buttons, fields, inline controls, and route access all update reactively without a page reload.

### How Permissions Work

Permissions are stored as editable data in a `PermissionMap` (`Record<Role, Permission[]>`) in `src/services/storage.ts`. When modified via the permission matrix, the in-memory map is updated and pushed to a Zustand store (`permission-store.ts`). The single `can()` function in `src/lib/permission-engine.ts` checks permissions against this map. All UI gating uses `usePermission().hasPermission()` which reads from the reactive store — there are no hardcoded role checks anywhere.

## Organization Scoping

- **Platform users** (Super Admin, Auditor) can view all organizations and switch between them via the **OrganizationSwitcher** in the navbar.
- **Org-specific users** (Org Admin, Team Lead, Agent) are restricted to their own organization. The OrganizationSwitcher only shows that one org.
- **Agents** additionally have their ticket view auto-filtered to only tickets assigned to them (`use-tickets.ts:38-41`).

All data-fetching functions accept an `OrgScope` parameter and use `filterByOrg()` from `src/lib/organization-filter.ts` to enforce isolation. Query keys include `scope.organizationId` and `scope.role` to prevent cache leaks between organizations.

## Key Technical Decisions

### Cursor-Based Pagination

The ticket table uses cursor-based pagination (via TanStack Query's `useInfiniteQuery`) instead of offset-based pagination. This ensures stable results when tickets are added or removed during pagination — no duplicates or skipped entries. The `DataTable` component accepts an `onLoadMore` callback for infinite scroll integration.

### TanStack Table for Reusable Data Tables

TanStack Table provides a headless, type-safe table API that separates rendering from logic. It's wrapped once in `src/components/tables/data-table.tsx` and reused across tickets, staff, and organization views. Features: sorting, empty/loading/error states, and extensible cell rendering.

### Single Permission Engine

All access rules flow through `permission-engine.ts` — there is no duplicated role-checking logic. The `PermissionGate` component wraps UI elements, `PermissionPageGate` wraps pages, and `RouteGuard` checks route access. Updates to permissions propagate immediately through the Zustand store.

### Feature-Based Architecture

Each feature (tickets, staff, organizations, analytics, permissions, auth) owns its types, constants, API functions, hooks, and components. Shared infrastructure (UI primitives, stores, lib utilities) lives in top-level folders. This keeps concerns isolated and makes features independently testable.

### InlineSelect for Table Editing

Instead of using shadcn `Select` inside table cells (which produces a nested box-in-box layout), a custom `InlineSelect` component renders the badge as the clickable trigger. The dropdown menu appears directly on click without the extra Select wrapper visual.

### Simulated Backend

All data lives in `src/services/storage.ts` — an in-memory store initialized from seed data in `src/data/`. API functions (in `features/*/api/`) add simulated delays via `delay()` before reading/writing storage. This pattern mimics a real backend layer and makes it straightforward to swap in a real API later.

## Seed Data

| Entity | Count |
|--------|-------|
| Organizations | 3 (Everest Trek Expeditions, Annapurna Rescue Ops, Kathmandu Valley Tours) |
| Users | 11 (1 Super Admin, 1 Auditor, 3 Org Admins, 3 Team Leads, 3 Agents) |
| Tickets | 18 (6 per organization, various statuses and priorities) |

## Features Omitted (Not in Requirements)

The following were not part of the assignment scope and are not implemented:

- **Real backend / database** — the spec explicitly requires mock data only with no backend.
- **Persistent data** — the spec does not require data to survive page refreshes. All state is ephemeral in-memory.
- **Real authentication** — the spec requests "session simulation" (switching between seeded users), not real login credentials, OAuth, or JWT.
- **Real-time updates** — the spec does not require WebSocket, SSE, or push notifications. Data updates via mutation + query invalidation.
- **File/image uploads** — not required by the spec. Tickets and users have no attachment support.
- **Email notifications** — the spec does not require outbound communication or notification simulation.
- **Staff/org table pagination** — the spec requires pagination only for the ticket list. Staff and org tables render all data at once, which is acceptable at current seed data volumes.
- **Mobile sidebar collapse** — sidebar collapse/expand is desktop-only. On mobile it uses an overlay drawer. The spec does not require responsive sidebar behavior.
- **SSG/ISR optimization** — the spec does not require incremental static regeneration or advanced caching strategies.
