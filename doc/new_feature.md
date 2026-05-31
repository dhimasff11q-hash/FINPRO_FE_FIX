# PROJECT SEARCH FEATURE — AUDIT FIRST, THEN IMPLEMENT

## Context

This project already has an existing Project List page used by both Admin and Worker roles.

Before making any code changes, perform a complete audit of the existing implementation and provide findings.

DO NOT implement immediately.

---

# PHASE 1 — AUDIT

Analyze the current codebase and report:

## 1. Project List Data Flow

Identify:

* Project List page/component
* API endpoint(s) used to fetch projects
* Controller
* Service
* Repository / Query layer
* Existing pagination implementation
* Existing filter implementation

Document the flow:

```text
UI
→ API Call
→ Controller
→ Service
→ Repository
→ Database Query
```

---

## 2. Current Search Capability

Check whether any search functionality already exists.

Report:

* Existing search fields
* Existing query parameters
* Existing backend support
* Reusable logic that can be leveraged

---

## 3. Pagination Audit

Verify:

* Current page size
* Current pagination mechanism
* Whether pagination is server-side or client-side
* How total records are calculated

Search implementation must NOT break existing pagination behavior.

---

## 4. Role-Based Differences

Audit Admin and Worker project list behavior.

Identify:

* Shared components
* Separate components
* Existing role restrictions
* Existing role-based query conditions

Particularly verify how Worker projects are currently restricted.

Example:

```sql
assigned_worker_id = current_user_id
```

or equivalent business rule.

---

## 5. Database Field Audit

Determine the exact field used to represent project brand names.

Examples:

```text
brand_name
project_name
name
client_name
```

Do not assume.

Report the actual field name used in database queries.

---

# REQUIRED AUDIT OUTPUT

Provide a concise report containing:

## Existing Architecture

* Project List Component
* API Endpoint
* Controller
* Service
* Repository

## Search Readiness

* Reusable logic
* Required changes
* Potential risks

## Estimated Impact

Classify as:

* Low Impact
* Medium Impact
* High Impact

and explain why.

---

# PHASE 2 — IMPLEMENTATION

Only proceed after audit findings are complete.

---

## Feature Scope

Feature:

```text
Project Search
```

Search target:

```text
Project Brand Name only
```

Examples:

```text
Shopee
Tokopedia
BumbuMasak.co
```

Search MUST NOT include:

* Task Title
* Description
* Status
* Priority
* Category
* Worker
* Any task-level fields

Search applies ONLY to Project List.

---

## Roles

### Admin Side

Search:

```text
Project Brand Search
```

Filters:

* Status
* Priority
* Category
* Worker

---

### Worker Side

Search:

```text
Project Brand Search
```

Filters:

* Status
* Priority
* Category

Worker filter MUST NOT be shown.

Worker project restrictions must remain unchanged.

---

## Backend Requirements

Extend the existing Project List endpoint.

Do NOT create a new endpoint unless absolutely required.

Expected query pattern:

```http
GET /projects?page=1&limit=10&search=shopee
```

Search behavior:

* Case insensitive
* Partial matching
* Works together with pagination
* Works together with existing filters

Example:

```sql
WHERE project_brand LIKE '%shopee%'
```

Use actual database field discovered during audit.

---

## Frontend Requirements

Add:

```text
Search Input
Search Button
```

Behavior:

* Clicking Search triggers request
* Pressing Enter triggers request
* Search resets pagination to page 1

Optional:

```text
Clear Search
```

only if existing UX already supports it.

---

## Restrictions

DO NOT modify:

* Business logic
* Permissions
* Role handling
* Existing pagination logic
* Existing sorting logic
* Existing filtering logic
* Backend architecture

Only extend existing Project List querying capabilities.

---

## Deliverables

1. Audit Report
2. Implementation Plan
3. Files Impacted
4. Risk Assessment
5. Final Implementation
6. Validation Checklist
