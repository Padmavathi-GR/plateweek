"use client";
import { useState } from "react";
import { DAYS, SLOTS, useMealPlan } from "@/context/MealPlanContext";

export default function RecipeCard({ recipe: { name, thumb, category, area } }) {
  const { addMeal } = useMealPlan();
  const [day, setDay] = useState("Mon");
  const [slot, setSlot] = useState("Dinner");
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addMeal({ name, thumb, day, slot });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-ink/10 bg-white">
      {thumb && <img src={thumb} alt={name} className="h-40 w-full object-cover" loading="lazy" />}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold leading-tight">{name}</h3>
          <p className="text-xs text-ink/60">{[category, area].filter(Boolean).join(", ")}</p>
        </div>
        <div className="mt-auto flex gap-2">
          <select aria-label="Day" value={day} onChange={(e) => setDay(e.target.value)} className="input">{DAYS.map((d) => <option key={d}>{d}</option>)}</select>
          <select aria-label="Meal" value={slot} onChange={(e) => setSlot(e.target.value)} className="input">{SLOTS.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <button onClick={handleAdd} className="btn-primary">{added ? "Added to plan" : "Add to plan"}</button>
      </div>
    </article>
  );
}
