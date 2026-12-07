"use client";
import { useState } from "react";
import { useMealPlan } from "@/context/MealPlanContext";

export default function MealSlot({ slot, meal }) {
  const { updateMeal, removeMeal, prefs } = useMealPlan();
  const [swapping, setSwapping] = useState(false);
  const [error, setError] = useState("");

  const handleSwap = async () => {
    setSwapping(true); setError("");
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task: "swap", current: meal.name, slot, ...prefs }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      updateMeal(meal.id, { name: data.name, note: data.note, thumb: "" });
    } catch (e) { setError(e.message || "Swap failed"); }
    finally { setSwapping(false); }
  };
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(meal?.note || "");

  if (!meal) return <div className="rounded-lg border border-dashed border-ink/20 p-2 text-xs text-ink/50">{slot}: empty</div>;

  return (
    <div className="rounded-lg bg-white p-2 text-sm shadow-sm">
      <p className="text-xs text-ink/60">{slot}</p>
      <p className="font-medium leading-tight">{meal.name}</p>
      {editing ? (
        <div className="mt-1 flex gap-1">
          <input className="input !py-1" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note" aria-label="Note" />
          <button className="btn-primary !px-2 !py-1" onClick={() => { updateMeal(meal.id, { note }); setEditing(false); }}>Save</button>
        </div>
      ) : (
        <>
          {meal.note && <p className="mt-1 text-xs italic text-ink/70">{meal.note}</p>}
          <div className="mt-1 flex gap-3 text-xs">
            <button className="text-leaf hover:underline" onClick={() => setEditing(true)}>Edit note</button>
            <button className="text-leaf hover:underline" disabled={swapping} onClick={handleSwap}>{swapping ? "Swapping…" : "AI swap"}</button>
            <button className="text-tomato hover:underline" onClick={() => removeMeal(meal.id)}>Remove</button>
          </div>
          {error && <p role="alert" className="mt-1 text-xs text-tomato">{error}</p>}
        </>
      )}
    </div>
  );
}
