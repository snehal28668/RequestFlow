// Run with: node scripts/smoke-test.mjs (while npm run dev is running)
const base = "http://localhost:3000";
const creator = { "Content-Type": "application/json", "x-user-id": "creator-demo-1", "x-user-role": "Creator" };
const reviewer = { "Content-Type": "application/json", "x-user-id": "reviewer-demo-1", "x-user-role": "Reviewer" };
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const created = await fetch(`${base}/api/requests`, { method: "POST", headers: creator, body: JSON.stringify({ title: "Smoke test request", description: "A sufficiently long test description." }) });
const createdJson = await created.json();
assert(created.status === 201, "Creator should create a draft");
const id = createdJson.data.id;
const submit = await fetch(`${base}/api/requests/${id}/action`, { method: "PATCH", headers: creator, body: JSON.stringify({ action: "submit" }) });
assert(submit.status === 200, "Creator should submit draft");
const approve = await fetch(`${base}/api/requests/${id}/action`, { method: "PATCH", headers: reviewer, body: JSON.stringify({ action: "approve" }) });
assert(approve.status === 200, "Reviewer should approve submitted request");
const cancel = await fetch(`${base}/api/requests/${id}/action`, { method: "PATCH", headers: creator, body: JSON.stringify({ action: "cancel" }) });
assert(cancel.status === 409, "Approved request must not be cancellable");
console.log("Smoke test passed: create -> submit -> approve; cancel approved request blocked.");
