"use client";
import { useEffect, useState } from "react";
import RecipeCard from "@/components/RecipeCard";

// TheMealDB: free public REST API, no key needed
const API = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

export default function RecipesPage() {
  const [query, setQuery] = useState("chicken");
  const [term, setTerm] = useState("chicken");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError("");
      try {
        const res = await fetch(API + encodeURIComponent(term));
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data = await res.json();
        if (cancelled) return;
        setRecipes((data.meals || []).map((m) => ({ id: m.idMeal, name: m.strMeal, thumb: m.strMealThumb, category: m.strCategory, area: m.strArea })));
      } catch (e) {
        if (!cancelled) setError(e.message || "Could not load recipes. Check your connection and try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [term]);

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">Find recipes</h1>
      <form onSubmit={(e) => { e.preventDefault(); setTerm(query.trim()); }} className="mb-6 flex gap-2">
        <input className="input max-w-md" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by dish, e.g. pasta" aria-label="Search recipes" />
        <button className="btn-primary" disabled={!query.trim()}>Search</button>
      </form>
      {loading && <p>Loading recipes…</p>}
      {error && <p role="alert" className="text-tomato">{error}</p>}
      {!loading && !error && recipes.length === 0 && <p>No recipes match “{term}”. Try a broader word.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {recipes.map((r) => <RecipeCard key={r.id} recipe={r} />)}
      </div>
    </section>
  );
}
