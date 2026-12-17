# RequestFlow — Full Stack Practical Assessment

A responsive request workflow app built with Next.js App Router, TypeScript, API routes, Zod, and in-memory storage.

## Features
- Creator can create Draft requests, submit them, and cancel Draft requests.
- Reviewer can view requests and approve/reject Submitted requests.
- Backend validates payloads, roles, ownership, and status transitions.
- Structured JSON errors and HTTP status codes.
- Request list, status filters, responsive dashboard.

## Requirements
- Node.js 20.9+ recommended
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Demo roles
Use the role selector in the top-right corner. The app sends a demo user ID and role in request headers (`x-user-id`, `x-user-role`). Creator sees only their own requests; Reviewer sees all requests.

**Security assumption:** This is an assessment demonstration, not production authentication. Headers can be forged by a client. In production, replace `src/lib/auth.ts` with verified session/JWT authentication and fetch the user's role from a trusted server-side source. Never trust a role supplied directly by an unauthenticated client.

## API
All endpoints expect `x-user-id` and `x-user-role` headers.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/requests` | List visible requests |
| POST | `/api/requests` | Creator creates Draft |
| GET | `/api/requests/:id` | Get one request |
| PATCH | `/api/requests/:id/action` | Submit / approve / reject / cancel |

Example create payload:
```json
{"title":"New laptop approval","description":"Requesting a laptop for development work."}
```
Example action payload:
```json
{"action":"submit"}
```

## Workflow rules
- Draft -> Submitted: Creator only
- Draft / Submitted / Rejected -> Cancelled: owning Creator only (any status except Approved)
- Submitted -> Approved: Reviewer only
- Submitted -> Rejected: Reviewer only
- All other transitions are rejected with HTTP 409.

## Architecture
- `src/app`: Next.js pages and API route handlers.
- `src/components`: reserved for reusable UI components as the app grows.
- `src/lib/validation.ts`: Zod request schemas.
- `src/lib/transitions.ts`: centralized state transition rules.
- `src/lib/storage.ts`: in-memory data store.
- `src/lib/auth.ts`: demo actor resolution (replace for production).
- `src/types`: shared TypeScript types.

## Storage limitation
In-memory storage is intentionally used because the PRD permits it. Data is lost when the server process restarts and may not persist reliably on serverless deployments. Use a database for production persistence.

## Deployment
Deploy on a Node.js-compatible host. Because storage is in-memory, use a single persistent Node process for a stable demo; serverless instances may have separate ephemeral stores. Configure no environment variables for this demo.

## Suggested manual test
1. Select Creator; create a request with a title and description.
2. Submit it for review.
3. Select Reviewer; approve or reject the submitted request.
4. Try to approve a Draft or cancel an Approved request through the API; confirm it is rejected.
5. Try creating a request as Reviewer; confirm HTTP 403.


## Screenshots

### Creator Dashboard
![Creator Dashboard](public/screenshots/Dashboard.png)

### Create Request
![Create Request](public/screenshots/create-request.png)

### Reviewer Dashboard
![Reviewer Dashboard](public/screenshots/review-dashboard.png)
