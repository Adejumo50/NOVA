"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ActivityReward } from "@/components/activity-reward";

type Post = { id: string; user_id: string; body: string; created_at: string; username: string };

const rules = [
  "Respect other members. No harassment, threats or hate speech.",
  "Never share recovery phrases, private keys, passwords or OTPs.",
  "Do not post fake giveaways, referral spam or guaranteed-profit claims.",
  "Verify links and token details before connecting a wallet."
];

export function CommunitySpace() {
  const [accepted, setAccepted] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [userId, setUserId] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  const loadPosts = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id || "");
    if (!user) { setPosts([]); setLoading(false); return; }
    const { data, error } = await supabase.from("nova_community_posts")
      .select("id,user_id,body,created_at").order("created_at", { ascending: false }).limit(50);
    if (error) { setMessage(error.message); setLoading(false); return; }
    const rows = data || [];
    const ids = [...new Set(rows.map(row => row.user_id))];
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id,username").in("id", ids)
      : { data: [] as { id: string; username: string | null }[] };
    const names = new Map((profiles || []).map(profile => [profile.id, profile.username || "NOVA member"]));
    setPosts(rows.map(row => ({ ...row, username: names.get(row.user_id) || "NOVA member" })));
    setLoading(false);
  }, []);

  useEffect(() => { void loadPosts(); }, [loadPosts]);

  async function publish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = body.trim();
    if (clean.length < 5 || clean.length > 1000 || sending) return;
    if (!supabase) { setMessage("Community connection is not configured."); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setMessage("Please sign in before posting."); return; }
    setSending(true); setMessage("");
    const { error } = await supabase.from("nova_community_posts").insert({ user_id: user.id, body: clean });
    if (error) setMessage(error.message);
    else { setBody(""); setMessage("Your post is now published."); await loadPosts(); }
    setSending(false);
  }

  async function removePost(id: string) {
    if (!supabase || !userId) return;
    const { error } = await supabase.from("nova_community_posts").delete().eq("id", id).eq("user_id", userId);
    if (error) setMessage(error.message);
    else { setPosts(items => items.filter(item => item.id !== id)); setMessage("Your post was deleted."); }
  }

  return <div className="grid gap-4">
    <div className="rounded-2xl border border-violet-300/15 bg-violet-300/[.05] p-5">
      <p className="font-semibold">Welcome to the NOVA community</p>
      <p className="muted mt-2 text-sm leading-6">Share project updates, ask questions and learn with other NOVA members. Posts are visible to signed-in members.</p>
    </div>

    <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
      <h3 className="font-semibold">Community guidelines</h3>
      <ul className="mt-3 grid gap-3">{rules.map(rule => <li key={rule} className="flex gap-3 text-sm leading-6 text-slate-300"><span className="text-cyan-300">•</span>{rule}</li>)}</ul>
      <label className="mt-5 flex items-start gap-3 border-t border-white/10 pt-4 text-sm text-slate-200"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="mt-1 h-4 w-4 accent-violet-400"/>I have read and agree to follow these community guidelines.</label>
      <ActivityReward activityKey="community_guidelines" points={5} unlocked={accepted} label="Claim welcome reward"/>
    </div>

    <section className="rounded-2xl border border-white/10 bg-black/20 p-5">
      <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">Member discussions</h3><p className="muted mt-1 text-xs">Latest 50 posts</p></div><button type="button" onClick={() => {setLoading(true);void loadPosts();}} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">Refresh</button></div>
      {userId ? <form onSubmit={publish} className="mt-4 grid gap-2"><label htmlFor="nova-community-post" className="text-xs text-slate-300">Write a community post</label><textarea id="nova-community-post" value={body} onChange={e => setBody(e.target.value)} maxLength={1000} rows={3} placeholder="Ask a question or share something useful…" className="w-full rounded-xl border border-white/10 bg-[#080d19] px-3 py-3 text-sm text-white outline-none focus:border-violet-300/40"/><div className="flex items-center justify-between gap-2"><span className="muted text-[10px]">{body.trim().length}/1000 characters</span><button type="submit" disabled={sending || body.trim().length < 5} className="primary-btn px-4 py-2 text-xs disabled:opacity-40">{sending ? "Publishing…" : "Publish post"}</button></div></form> : <p className="muted mt-4 rounded-xl border border-white/10 p-3 text-sm">Sign in to read and publish member discussions.</p>}
      {message && <p role="status" className="mt-3 text-xs text-cyan-200">{message}</p>}
      <div className="mt-4 grid gap-3">
        {loading && <p className="muted text-sm">Loading community posts…</p>}
        {!loading && userId && posts.length === 0 && <p className="muted rounded-xl border border-white/10 p-4 text-sm">No posts yet. Start the first discussion.</p>}
        {posts.map(post => <article key={post.id} className="rounded-xl border border-white/10 p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold">{post.username}</p><p className="muted mt-1 text-[10px]">{new Date(post.created_at).toLocaleString()}</p></div>{post.user_id === userId && <button type="button" onClick={() => void removePost(post.id)} className="text-xs text-rose-300 underline">Delete</button>}</div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-200">{post.body}</p></article>)}
      </div>
    </section>
  </div>;
}
