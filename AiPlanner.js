"use client";
import { useState } from "react";
import { useMealPlan } from "@/context/MealPlanContext";

const initial = { diet: "Vegetarian", calories: "2000", allergies: "", cuisine: "" };

export default function AiPlanner() {
  const { addMany, setPrefs } = useMealPlan();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [done, setDone] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const err = {};
    const cal = Number(form.calories);
    if (!cal || cal < 1000 || cal > 5000) err.calories = "Enter calories between 1000 and 5000.";
    if (form.allergies.length > 100) err.allergies = "Keep allergies under 100 characters.";
    return err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err); setApiError(""); setDone(false);
    if (Object.keys(err).length) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");
      addMany(data.meals);
      setPrefs(form);
      setDone(true);
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-ink/10 bg-white p-4" noValidate>
      <h2 className="font-semibold">Generate a week with AI</h2>
      <p className="mb-3 text-sm text-ink/70">Tell us your needs and AI fills your empty week with 21 meals. This replaces existing meals.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">Diet
          <select name="diet" value={form.diet} onChange={handleChange} className="input mt-1">
            {["Vegetarian", "Vegan", "Non-vegetarian", "Eggetarian", "High protein"].map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label className="text-sm">Daily calories
          <input name="calories" value={form.calories} onChange={handleChange} className="input mt-1" inputMode="numeric" />
          {errors.calories && <span className="text-xs text-tomato">{errors.calories}</span>}
        </label>
        <label className="text-sm">Allergies
          <input name="allergies" value={form.allergies} onChange={handleChange} className="input mt-1" placeholder="e.g. peanuts" />
          {errors.allergies && <span className="text-xs text-tomato">{errors.allergies}</span>}
        </label>
        <label className="text-sm">Cuisine (optional)
          <input name="cuisine" value={form.cuisine} onChange={handleChange} className="input mt-1" placeholder="e.g. South Indian" />
        </label>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button className="btn-primary" disabled={loading}>{loading ? "Generating…" : "Generate plan"}</button>
        {done && <span className="text-sm text-leaf">Plan added to your week.</span>}
        {apiError && <span role="alert" className="text-sm text-tomato">{apiError}</span>}
      </div>
    </form>
  );
}
