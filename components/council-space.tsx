"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock3, Plus, RefreshCw, ThumbsDown, ThumbsUp, Vote } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Proposal = { id: string; author_id: string; title: string; summary: string; body: string; category: string; status: string; voting_ends_at: string; created_at: string };
type Ballot = { proposal_id: string; voter_id: string; choice: string };

export function CouncilSpace() {
  const [userId, setUserId] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [votes, setVotes] = useState<Ballot[]>([]);
  const [names, setNames] = useState<Record<string,string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Ecosystem");

  const load = useCallback(async () => {
    if (!supabase) { setMessage("NOVA database is not configured."); setLoading(false); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id || "");
    if (!user) { setProposals([]); setVotes([]); setLoading(false); return; }
    const [proposalResult, voteResult] = await Promise.all([
      supabase.from("nova_council_proposals").select("*").order("created_at", { ascending: false }).limit(60),
      supabase.from("nova_council_votes").select("proposal_id,voter_id,choice")
    ]);
    if (proposalResult.error) setMessage(proposalResult.error.message);
    if (voteResult.error) setMessage(voteResult.error.message);
    const rows = (proposalResult.data || []) as Proposal[];
    const ballots = (voteResult.data || []) as Ballot[];
    setProposals(rows); setVotes(ballots);
    const ids = [...new Set(rows.map(p => p.author_id))];
    if (ids.length) {
      const { data: profiles } = await supabase.from("profiles").select("id,username").in("id", ids);
      const map: Record<string,string> = {};
      (profiles || []).forEach((p: {id:string;username:string|null}) => { map[p.id] = p.username || "NOVA member"; });
      setNames(map);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function createProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !userId || saving) return;
    setSaving(true); setMessage("");
    const { error } = await supabase.from("nova_council_proposals").insert({
      author_id: userId, title: title.trim(), summary: summary.trim(), body: body.trim(), category
    });
    if (error) setMessage(error.message);
    else { setTitle(""); setSummary(""); setBody(""); setShowCreate(false); setMessage("Your proposal is now open for community voting."); await load(); }
    setSaving(false);
  }

  async function castVote(proposalId: string, choice: "support" | "oppose") {
    if (!supabase || !userId || saving) return;
    setSaving(true); setMessage("");
    const { error } = await supabase.from("nova_council_votes").insert({ proposal_id: proposalId, voter_id: userId, choice });
    if (error) setMessage(error.code === "23505" ? "Your vote has already been recorded." : error.message);
    else { setMessage("Your vote has been recorded."); await load(); }
    setSaving(false);
  }

  async function closeProposal(proposalId: string) {
    if (!supabase) return;
    const { error } = await supabase.from("nova_council_proposals").update({ status: "closed" }).eq("id", proposalId).eq("author_id", userId);
    setMessage(error ? error.message : "Voting closed for this proposal.");
    if (!error) await load();
  }

  if (!userId && !loading) return <div className="nova-card p-6 text-center"><Vote className="mx-auto text-violet-300" size={30}/><h3 className="mt-3 font-semibold">Sign in to join NOVA Council</h3><p className="muted mt-2 text-sm">Read proposals, share ideas and vote on the future direction of NOVA.</p><a className="primary-btn mt-4" href="/#join-nova">Sign in or create account</a></div>;

  const openCount = proposals.filter(p => p.status === "open" && new Date(p.voting_ends_at).getTime() > Date.now()).length;
  const myVotes = votes.filter(v => v.voter_id === userId).length;

  return <div className="grid gap-5">
    <div className="grid gap-3 sm:grid-cols-3"><div className="nova-card p-4"><p className="muted text-xs">Community proposals</p><p className="mt-2 text-2xl font-black">{proposals.length}</p></div><div className="nova-card p-4"><p className="muted text-xs">Open for voting</p><p className="mt-2 text-2xl font-black">{openCount}</p></div><div className="nova-card p-4"><p className="muted text-xs">Your votes</p><p className="mt-2 text-2xl font-black">{myVotes}</p></div></div>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Community governance</h2><p className="muted mt-1 text-xs">Ideas become proposals. Members help shape priorities.</p></div><div className="flex gap-2"><button onClick={() => void load()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs"><RefreshCw size={14}/> Refresh</button><button onClick={() => setShowCreate(v => !v)} className="primary-btn"><Plus size={15}/> New proposal</button></div></div>
    {showCreate && <form onSubmit={createProposal} className="nova-card grid gap-3 p-4 sm:p-5"><h3 className="font-semibold">Submit a proposal</h3><input className="nova-field" value={title} onChange={e => setTitle(e.target.value)} minLength={8} maxLength={120} placeholder="Proposal title" required/><input className="nova-field" value={summary} onChange={e => setSummary(e.target.value)} minLength={20} maxLength={240} placeholder="Short summary (20–240 characters)" required/><textarea className="nova-field" rows={5} value={body} onChange={e => setBody(e.target.value)} minLength={40} maxLength={4000} placeholder="Explain the idea, why it matters and how it could work…" required/><select className="nova-field" value={category} onChange={e => setCategory(e.target.value)}><option>Ecosystem</option><option>Product</option><option>Community</option></select><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-white/10 px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="primary-btn">{saving ? "Submitting…" : "Publish proposal"}</button></div></form>}
    {message && <p role="status" className="rounded-xl border border-cyan-300/15 bg-cyan-300/[.05] p-3 text-xs text-cyan-100">{message}</p>}
    {loading && <p className="muted text-sm">Loading proposals…</p>}
    {!loading && proposals.length === 0 && <div className="nova-card p-6 text-center"><p className="font-semibold">No proposals yet</p><p className="muted mt-2 text-sm">Start a constructive conversation about NOVA’s future.</p></div>}
    <div className="grid gap-3">{proposals.map(proposal => {
      const proposalVotes = votes.filter(v => v.proposal_id === proposal.id);
      const support = proposalVotes.filter(v => v.choice === "support").length;
      const oppose = proposalVotes.filter(v => v.choice === "oppose").length;
      const myVote = proposalVotes.find(v => v.voter_id === userId);
      const isOpen = proposal.status === "open" && new Date(proposal.voting_ends_at).getTime() > Date.now();
      const remaining = Math.max(0, Math.ceil((new Date(proposal.voting_ends_at).getTime() - Date.now()) / 86400000));
      return <article key={proposal.id} className="nova-card p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full border border-violet-300/20 bg-violet-300/[.07] px-2.5 py-1 text-[10px] font-bold text-violet-200">{proposal.category}</span><h3 className="mt-3 text-base font-bold">{proposal.title}</h3><p className="muted mt-1 text-xs">Proposed by {names[proposal.author_id] || "NOVA member"} · {new Date(proposal.created_at).toLocaleDateString()}</p></div><span className={isOpen ? "rounded-full bg-emerald-300/10 px-3 py-1 text-[10px] font-bold text-emerald-200" : "rounded-full bg-white/5 px-3 py-1 text-[10px] text-slate-400"}>{isOpen ? "VOTING OPEN" : "CLOSED"}</span></div><p className="mt-3 text-sm font-medium leading-6 text-slate-200">{proposal.summary}</p><p className="muted mt-2 whitespace-pre-wrap text-sm leading-6">{proposal.body}</p><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-emerald-300/[.06] p-3"><p className="muted text-[10px]">Support</p><p className="mt-1 text-lg font-bold text-emerald-200">{support}</p></div><div className="rounded-xl bg-rose-300/[.06] p-3"><p className="muted text-[10px]">Oppose</p><p className="mt-1 text-lg font-bold text-rose-200">{oppose}</p></div></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-3"><span className="muted inline-flex items-center gap-1 text-xs"><Clock3 size={13}/>{isOpen ? `${remaining} day(s) left` : "Voting period ended"}</span>{proposal.author_id === userId && isOpen ? <button onClick={() => void closeProposal(proposal.id)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Close voting</button> : myVote ? <span className="inline-flex items-center gap-1 text-xs text-cyan-200"><CheckCircle2 size={14}/> You voted: {myVote.choice}</span> : isOpen ? <div className="flex gap-2"><button disabled={saving} onClick={() => void castVote(proposal.id,"support")} className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/20 px-3 py-2 text-xs text-emerald-200"><ThumbsUp size={13}/> Support</button><button disabled={saving} onClick={() => void castVote(proposal.id,"oppose")} className="inline-flex items-center gap-1 rounded-lg border border-rose-300/20 px-3 py-2 text-xs text-rose-200"><ThumbsDown size={13}/> Oppose</button></div> : <span className="muted text-xs">Voting is closed</span>}</div></article>;
    })}</div>
    <p className="muted text-[11px]">NOVA Council is an early community feedback tool. Votes guide discussion and do not yet create legally binding governance decisions or control treasury funds.</p>
  </div>;
}
