"use client";
import { createContext, useContext, useEffect, useState } from "react";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SLOTS = ["Breakfast", "Lunch", "Dinner"];

const MealPlanContext = createContext(null);

// plan shape: array of meal objects { id, day, slot, name, thumb, note }
export function MealPlanProvider({ children }) {
  const [plan, setPlan] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [prefs, setPrefs] = useState({ diet: "Vegetarian", calories: "2000", allergies: "", cuisine: "" });

  useEffect(() => {
    try {
      setPlan(JSON.parse(localStorage.getItem("mealplan") || "[]"));
      const saved = localStorage.getItem("mealprefs");
      if (saved) setPrefs(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem("mealplan", JSON.stringify(plan)); }, [plan, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("mealprefs", JSON.stringify(prefs)); }, [prefs, loaded]);

  // Create (replaces anything already in that day+slot)
  const addMeal = (meal) =>
    setPlan((p) => [...p.filter((m) => !(m.day === meal.day && m.slot === meal.slot)), { id: crypto.randomUUID(), note: "", thumb: "", ...meal }]);
  const addMany = (meals) => meals.forEach(addMeal);
  // Update
  const updateMeal = (id, changes) => setPlan((p) => p.map((m) => (m.id === id ? { ...m, ...changes } : m)));
  // Delete
  const removeMeal = (id) => setPlan((p) => p.filter((m) => m.id !== id));
  const clearPlan = () => setPlan([]);

  return (
    <MealPlanContext.Provider value={{ plan, loaded, prefs, setPrefs, addMeal, addMany, updateMeal, removeMeal, clearPlan }}>
      {children}
    </MealPlanContext.Provider>
  );
}

export const useMealPlan = () => {
  const ctx = useContext(MealPlanContext);
  if (!ctx) throw new Error("useMealPlan must be used inside MealPlanProvider");
  return ctx;
};
