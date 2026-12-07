"use client";
import { useState } from "react";
import { useMealPlan } from "@/context/MealPlanContext";

export default function GroceryPage() {
  const { plan } = useMealPlan();
  const [groups, setGroups] = useState([]);
  const [checked, setChecked] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setLoading(true); setError(""); setChecked({});
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "grocery", meals: plan.map((m) => m.name) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setGroups(data.groups);
    } catch (e) { setError(e.message || "Could not build the list."); }
    finally { setLoading(false); }
  };

  const toggle = (key) => setChecked((c) => ({ ...c, [key]: !c[key] }));

  return (
    <section>
      <h1 className="mb-2 text-2xl font-bold">Grocery list</h1>
      <p className="mb-4 text-sm text-ink/70">AI combines every meal in your week into one shopping list.</p>
      {plan.length === 0 ? <p>Your plan is empty. Add meals first, then come back here.</p> : (
        <button className="btn-primary mb-6" onClick={generate} disabled={loading}>{loading ? "Building list…" : `Build list from ${plan.length} meals`}</button>
      )}
      {error && <p role="alert" className="mb-4 text-tomato">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.category} className="rounded-xl border border-ink/10 bg-white p-4">
            <h2 className="mb-2 font-semibold">{g.category}</h2>
            <ul className="space-y-1">
              {g.items.map((item) => {
                const key = g.category + item;
                return (
                  <li key={key}>
                    <label className={`flex items-center gap-2 text-sm ${checked[key] ? "text-ink/40 line-through" : ""}`}>
                      <input type="checkbox" checked={!!checked[key]} onChange={() => toggle(key)} /> {item}
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
