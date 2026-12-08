"use client";
import { useEffect, useRef, useState } from "react";
import { useMealPlan } from "@/context/MealPlanContext";

const SUGGESTIONS = ["Is my week high in protein?", "What can I eat for a light dinner?", "Make my plan healthier"];

export default function ChatBot() {
  const { plan, prefs, addMany, removeMeal, clearPlan } = useMealPlan();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([{ role: "model", text: "Hi! I'm your nutritionist. Ask me about your meal plan." }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading, open]);

  const send = async (text) => {
    const q = text.trim();
    if (!q || loading) return;
    const next = [...messages, { role: "user", text: q }];
    setMessages(next); setInput(""); setError(""); setLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: "chat", messages: next.slice(1), plan: plan.map(({ day, slot, name }) => ({ day, slot, name })), prefs }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.clear) {
        clearPlan();
      } else {
        if (data.removals?.length) {
          data.removals.forEach((r) => {
            const existing = plan.find((m) => m.day === r.day && m.slot === r.slot);
            if (existing) removeMeal(existing.id);
          });
        }
        if (data.updates?.length) {
          addMany(data.updates);
        }
      }

      setMessages([...next, { role: "model", text: data.reply }]);
    } catch (e) { setError(e.message || "Chat failed. Try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <div className="mb-3 flex h-[28rem] w-[calc(100vw-2rem)] max-w-sm flex-col rounded-xl border border-ink/10 bg-white shadow-xl">
          <div className="border-b border-ink/10 px-4 py-2 font-semibold">Ask the nutritionist</div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {messages.map((m, i) => (
              <p key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 ${m.role === "user" ? "ml-auto bg-leaf text-white" : "bg-mist"}`}>{m.text}</p>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-ink/20 px-3 py-1 text-xs hover:bg-mist">{s}</button>)}
              </div>
            )}
            {loading && <p className="text-xs text-ink/60">Thinking…</p>}
            {error && <p role="alert" className="text-xs text-tomato">{error}</p>}
            <div ref={endRef} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-ink/10 p-2">
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your plan" aria-label="Message" />
            <button className="btn-primary" disabled={loading || !input.trim()}>Send</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} className="btn-primary ml-auto block rounded-full px-5 py-3 shadow-lg">{open ? "Close chat" : "Ask AI"}</button>
    </div>
  );
}
