 "use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Role, RequestItem } from "@/types/request";
const demoUsers = { Creator: "creator-demo-1", Reviewer: "reviewer-demo-1" } as const;
type Action = "submit" | "approve" | "reject" | "cancel";
const statusClass: Record<string, string> = { Draft: "gray", Submitted: "amber", Approved: "green", Rejected: "red", Cancelled: "gray" };
export default function Home() {
  const [role, setRole] = useState<Role>("Creator");
  const [items, setItems] = useState<RequestItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("All");
  const headers = useMemo(() => ({ "Content-Type": "application/json", "x-user-id": demoUsers[role], "x-user-role": role }), [role]);
  const load = useCallback(async () => {
    const res = await fetch("/api/requests", { headers });
    const json = await res.json();
    if (res.ok) setItems(json.data);
    else setMessage(json.error?.message ?? "Could not load requests.");
  }, [headers]);
  useEffect(() => { load(); }, [load]);
  async function createRequest(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/requests", { method: "POST", headers, body: JSON.stringify({ title, description }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? "Request creation failed.");
      setTitle(""); setDescription(""); setMessage("Draft request created."); await load();
    } catch (err) { setMessage(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  async function act(id: string, action: Action) {
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`/api/requests/${id}/action`, { method: "PATCH", headers, body: JSON.stringify({ action }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? "Action failed.");
      setMessage(`Request ${action} successful.`); await load();
    } catch (err) { setMessage(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  const visible = items.filter((item) => filter === "All" || item.status === filter);
  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">R</span><div><strong>RequestFlow</strong><small>Request management workspace</small></div></div>
      <label className="role-picker">Demo role <select value={role} onChange={(e) => { setRole(e.target.value as Role); setMessage(""); }}><option>Creator</option><option>Reviewer</option></select></label>
    </header>
    <section className="hero"><div><p className="eyebrow">WORKFLOW OVERVIEW</p><h1>Manage requests,<br/><span>with clarity.</span></h1><p className="subhead">Create, submit, review and track requests through a controlled approval workflow.</p></div><div className="hero-chip"><span className="pulse"/> Demo environment <small>In-memory storage</small></div></section>
    {message && <div className="notice" role="status">{message}</div>}
    <section className="stats">
      {["All", "Draft", "Submitted", "Approved", "Rejected", "Cancelled"].map((s) => <button key={s} className={`stat ${filter === s ? "selected" : ""}`} onClick={() => setFilter(s)}><span>{s}</span><strong>{s === "All" ? items.length : items.filter((i) => i.status === s).length}</strong></button>)}
    </section>
    <div className="content-grid">
      {role === "Creator" && <section className="panel create-panel"><div className="section-heading"><div><p className="eyebrow">NEW REQUEST</p><h2>Create a request</h2></div><span className="step-number">01</span></div>
        <form onSubmit={createRequest}><label>Request title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. New laptop approval" minLength={3} maxLength={100} required/></label><label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the request and why it is needed..." minLength={10} maxLength={2000} rows={5} required/></label><button className="primary" disabled={busy}>Create draft <span>↗</span></button></form>
        <p className="helper">A new request starts in Draft. You can submit or cancel it later.</p>
      </section>}
      <section className="panel list-panel"><div className="section-heading"><div><p className="eyebrow">{role === "Creator" ? "YOUR WORK" : "REVIEW QUEUE"}</p><h2>{role === "Creator" ? "Your requests" : "Requests to review"}</h2></div><button className="refresh" onClick={load} aria-label="Refresh requests">↻</button></div>
        {visible.length === 0 ? <div className="empty"><div className="empty-icon">✳</div><strong>No requests here yet</strong><p>{filter === "All" ? "Create a request to get started." : `There are no ${filter.toLowerCase()} requests.`}</p></div> :
        <div className="request-list">{visible.map((item) => <article className="request-card" key={item.id}><div className="request-top"><span className={`status ${statusClass[item.status]}`}>{item.status}</span><small>{new Date(item.createdAt).toLocaleDateString()}</small></div><h3>{item.title}</h3><p>{item.description}</p><small className="request-id">ID · {item.id.slice(0, 8)}</small><div className="actions">
          {role === "Creator" && item.status === "Draft" && <><button className="primary small" disabled={busy} onClick={() => act(item.id, "submit")}>Submit for review</button><button className="quiet small" disabled={busy} onClick={() => act(item.id, "cancel")}>Cancel</button></>}
          {role === "Reviewer" && item.status === "Submitted" && <><button className="approve small" disabled={busy} onClick={() => act(item.id, "approve")}>Approve</button><button className="reject small" disabled={busy} onClick={() => act(item.id, "reject")}>Reject</button></>}
        </div></article>)}</div>}
      </section>
    </div>
    <footer>RequestFlow <span>·</span> Full Stack Engineer Practical Assessment <span>·</span> Next.js + TypeScript + Zod</footer>
  </main>;
}