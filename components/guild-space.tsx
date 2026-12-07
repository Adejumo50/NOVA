"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { BriefcaseBusiness, CheckCircle2, Clock3, Plus, RefreshCw, Send, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Job = { id: string; owner_id: string; title: string; description: string; category: string; budget_label: string; status: string; created_at: string };
type Application = { id: string; job_id: string; applicant_id: string; pitch: string; status: string; created_at: string };

export function GuildSpace() {
  const [userId, setUserId] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [names, setNames] = useState<Record<string,string>>({});
  const [applied, setApplied] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Design");
  const [budget, setBudget] = useState("Discuss with client");
  const [applyTo, setApplyTo] = useState("");
  const [pitch, setPitch] = useState("");

  const load = useCallback(async () => {
    if (!supabase) { setMessage("NOVA database is not configured."); setLoading(false); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id || "");
    if (!user) { setJobs([]); setApplications([]); setLoading(false); return; }
    const [jobResult, applicationResult, ownApplicationResult] = await Promise.all([
      supabase.from("nova_guild_jobs").select("*").order("created_at", { ascending: false }).limit(60),
      supabase.from("nova_guild_applications").select("id,job_id,applicant_id,pitch,status,created_at").order("created_at", { ascending: false }).limit(100),
      supabase.from("nova_guild_applications").select("job_id").eq("applicant_id", user.id)
    ]);
    if (jobResult.error) setMessage(jobResult.error.message);
    if (applicationResult.error) setMessage(applicationResult.error.message);
    const jobRows = (jobResult.data || []) as Job[];
    const appRows = (applicationResult.data || []) as Application[];
    setJobs(jobRows); setApplications(appRows);
    setApplied((ownApplicationResult.data || []).map((row: {job_id:string}) => row.job_id));
    const ids = [...new Set([...jobRows.map(j => j.owner_id), ...appRows.map(a => a.applicant_id)])];
    if (ids.length) {
      const { data: profileRows } = await supabase.from("profiles").select("id,username").in("id", ids);
      const map: Record<string,string> = {};
      (profileRows || []).forEach((p: {id:string;username:string|null}) => { map[p.id] = p.username || "NOVA member"; });
      setNames(map);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function createJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId || saving) return;
    setSaving(true); setMessage("");
    const { error } = await supabase.from("nova_guild_jobs").insert({
      owner_id: userId, title: title.trim(), description: description.trim(),
      category, budget_label: budget.trim() || "Discuss with client"
    });
    if (error) setMessage(error.message);
    else { setTitle(""); setDescription(""); setBudget("Discuss with client"); setShowCreate(false); setMessage("Your opportunity is now listed."); await load(); }
    setSaving(false);
  }

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId || !applyTo || saving) return;
    setSaving(true); setMessage("");
    const { error } = await supabase.from("nova_guild_applications").insert({ job_id: applyTo, applicant_id: userId, pitch: pitch.trim() });
    if (error) setMessage(error.code === "23505" ? "You have already applied to this opportunity." : error.message);
    else { setPitch(""); setApplied(items => [...items, applyTo]); setApplyTo(""); setMessage("Your application has been sent."); await load(); }
    setSaving(false);
  }

  async function updateApplication(id: string, status: "accepted" | "declined") {
    if (!supabase) return;
    const { error } = await supabase.from("nova_guild_applications").update({ status }).eq("id", id);
    setMessage(error ? error.message : "Application status updated.");
    if (!error) await load();
  }

  async function closeJob(jobId: string) {
    if (!supabase) return;
    const { error } = await supabase.from("nova_guild_jobs").update({ status: "closed" }).eq("id", jobId).eq("owner_id", userId);
    setMessage(error ? error.message : "Opportunity closed.");
    if (!error) await load();
  }

  const myJobs = jobs.filter(job => job.owner_id === userId);
  const inbox = applications.filter(app => myJobs.some(job => job.id === app.job_id));

  if (!userId && !loading) return <div className="nova-card p-6 text-center"><BriefcaseBusiness className="mx-auto text-violet-300" size={30}/><h3 className="mt-3 font-semibold">Sign in to enter NOVA Guild</h3><p className="muted mt-2 text-sm">Create a profile, publish opportunities and apply to work with other members.</p><a className="primary-btn mt-4" href="/#join-nova">Sign in or create account</a></div>;

  return <div className="grid gap-5">
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="nova-card p-4"><p className="muted text-xs">Open opportunities</p><p className="mt-2 text-2xl font-black">{jobs.filter(j => j.status === "open").length}</p></div>
      <div className="nova-card p-4"><p className="muted text-xs">Your listings</p><p className="mt-2 text-2xl font-black">{myJobs.length}</p></div>
      <div className="nova-card p-4"><p className="muted text-xs">Your applications</p><p className="mt-2 text-2xl font-black">{applied.length}</p></div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-bold">Opportunity board</h2><p className="muted mt-1 text-xs">Find collaborators, offer skills and build together.</p></div>
      <div className="flex gap-2"><button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs"><RefreshCw size={14}/> Refresh</button><button onClick={() => setShowCreate(v => !v)} className="primary-btn"><Plus size={15}/> Post opportunity</button></div>
    </div>

    {showCreate && <form onSubmit={createJob} className="nova-card grid gap-3 p-4 sm:p-5">
      <h3 className="font-semibold">Create an opportunity</h3>
      <input className="nova-field" value={title} onChange={e => setTitle(e.target.value)} minLength={8} maxLength={100} placeholder="Example: Need a designer for a landing page" required/>
      <textarea className="nova-field" rows={4} value={description} onChange={e => setDescription(e.target.value)} minLength={30} maxLength={3000} placeholder="Describe the work, expected outcome and skills needed…" required/>
      <div className="grid gap-3 sm:grid-cols-2"><select className="nova-field" value={category} onChange={e => setCategory(e.target.value)}><option>Design</option><option>Development</option><option>Writing</option><option>Marketing</option><option>Community</option><option>Research</option><option>Other</option></select><input className="nova-field" value={budget} onChange={e => setBudget(e.target.value)} maxLength={80} placeholder="Budget / reward (optional)"/></div>
      <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="primary-btn">{saving ? "Publishing…" : "Publish listing"}</button></div>
    </form>}

    {applyTo && <form onSubmit={apply} className="nova-card grid gap-3 border-violet-300/25 p-4 sm:p-5"><h3 className="font-semibold">Apply to this opportunity</h3><textarea className="nova-field" rows={4} minLength={20} maxLength={1200} value={pitch} onChange={e => setPitch(e.target.value)} placeholder="Introduce yourself and explain how you can help…" required/><div className="flex justify-end gap-2"><button type="button" onClick={() => setApplyTo("")} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="primary-btn"><Send size={14}/> {saving ? "Sending…" : "Send application"}</button></div></form>}

    {message && <p role="status" className="rounded-xl border border-cyan-300/15 bg-cyan-300/[.05] p-3 text-xs text-cyan-100">{message}</p>}
    {loading && <p className="muted text-sm">Loading opportunities…</p>}
    {!loading && jobs.length === 0 && <div className="nova-card p-6 text-center"><p className="font-semibold">The board is ready for its first opportunity.</p><p className="muted mt-2 text-sm">Publish a listing to invite the community to collaborate.</p></div>}
    <div className="grid gap-3">{jobs.map(job => <article key={job.id} className="nova-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full border border-violet-300/20 bg-violet-300/[.07] px-2.5 py-1 text-[10px] font-bold text-violet-200">{job.category}</span><h3 className="mt-3 text-base font-bold">{job.title}</h3><p className="muted mt-1 text-xs">Posted by {names[job.owner_id] || "NOVA member"} · {new Date(job.created_at).toLocaleDateString()}</p></div><span className={job.status === "open" ? "rounded-full bg-emerald-300/10 px-3 py-1 text-[10px] font-bold text-emerald-200" : "rounded-full bg-white/5 px-3 py-1 text-[10px] text-slate-400"}>{job.status === "open" ? "OPEN" : "CLOSED"}</span></div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{job.description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-3"><span className="muted text-xs">Budget: <strong className="text-slate-200">{job.budget_label}</strong></span><div className="flex items-center gap-2">{job.owner_id === userId ? <><span className="muted inline-flex items-center gap-1 text-xs"><Users size={13}/>{applications.filter(a => a.job_id === job.id).length} applicants</span>{job.status === "open" && <button onClick={() => void closeJob(job.id)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Close listing</button>}</> : job.status === "open" ? applied.includes(job.id) ? <span className="inline-flex items-center gap-1 text-xs text-emerald-200"><CheckCircle2 size={14}/> Applied</span> : <button onClick={() => {setApplyTo(job.id);setPitch("");}} className="primary-btn px-3 py-2 text-xs">Apply now</button> : <span className="muted text-xs">Not accepting applications</span>}</div></div>
    </article>)}</div>

    {inbox.length > 0 && <section className="nova-card p-4 sm:p-5"><h3 className="font-semibold">Applications to your listings</h3><div className="mt-3 grid gap-3">{inbox.map(app => <div key={app.id} className="rounded-xl border border-white/10 p-3"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-semibold">{names[app.applicant_id] || "NOVA member"}</p><span className="muted text-xs">{app.status}</span></div><p className="muted mt-1 text-xs">{jobs.find(j => j.id === app.job_id)?.title}</p><p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{app.pitch}</p>{app.status === "pending" && <div className="mt-3 flex gap-2"><button onClick={() => void updateApplication(app.id,"accepted")} className="rounded-lg border border-emerald-300/20 px-3 py-2 text-xs text-emerald-200">Accept</button><button onClick={() => void updateApplication(app.id,"declined")} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">Decline</button></div>}</div>)}</div></section>}
    <p className="muted inline-flex items-center gap-2 text-[11px]"><Clock3 size={13}/> NOVA Guild connects members; contracts, payments and escrow are not handled by this early release.</p>
  </div>;
}
