import { NextResponse } from "next/server";

// Runs on the server so GEMINI_API_KEY is never sent to the browser.
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["Breakfast", "Lunch", "Dinner"];

async function askGemini(prompt) {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }),
  });
  if (!res.ok) throw new Error(`AI provider error (${res.status})`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "null";
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

async function chatGemini(history, system) {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: history.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: String(m.text).slice(0, 1000) }] })),
      generationConfig: { responseMimeType: "application/json" },
    }),
  });
  if (!res.ok) throw new Error(`AI provider error (${res.status})`);
  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  try {
    return JSON.parse(raw.replace(/```json|```/g, "").trim());
  } catch {
    return { reply: raw || "Sorry, I could not answer that.", clear: false, updates: [], removals: [] };
  }
}

const prefsText = ({ diet, calories, allergies, cuisine }) =>
  `diet=${diet}, about ${calories} kcal/day, allergies=${allergies || "none"}, cuisine=${cuisine || "any"}`;

export async function POST(req) {
  if (!process.env.GEMINI_API_KEY) return NextResponse.json({ error: "Server is missing GEMINI_API_KEY." }, { status: 500 });
  const body = await req.json();

  try {
    if (body.task === "chat") {
      const planText = (body.plan || []).map((m) => `${m.day} ${m.slot}: ${m.name}`).join("; ") || "empty";
      const system = `You are a friendly nutritionist inside a meal planner app. Answer briefly (under 120 words), only about food, nutrition and meal planning.
The user's preferences: ${prefsText(body.prefs || {})}.
Their current weekly plan: ${planText}.
Respond ONLY with JSON in this exact shape:
{"reply":"your message","clear":false,"updates":[{"day":"Mon","slot":"Dinner","name":"Dish name","note":"approx kcal and one key ingredient"}],"removals":[{"day":"Mon","slot":"Breakfast"}]}
Rules:
- Days must be one of Mon, Tue, Wed, Thu, Fri, Sat, Sun. Slots must be Breakfast, Lunch, or Dinner.
- Only include items in "updates" or "removals", or set "clear": true, when the user asks or confirms to add, change, swap, remove, or clear meals.
- Never say you updated the plan unless you include the exact changes in "updates", "removals", or "clear".`;

      const result = await chatGemini((body.messages || []).slice(-10), system);
      const updates = Array.isArray(result?.updates)
        ? result.updates
            .filter((m) => DAYS.includes(m.day) && SLOTS.includes(m.slot) && m.name)
            .map(({ day, slot, name, note }) => ({ day, slot, name: String(name), note: String(note || "") }))
        : [];
      const removals = Array.isArray(result?.removals)
        ? result.removals.filter((m) => DAYS.includes(m.day) && SLOTS.includes(m.slot)).map(({ day, slot }) => ({ day, slot }))
        : [];
      return NextResponse.json({
        reply: String(result?.reply || "Done!"),
        clear: Boolean(result?.clear),
        updates,
        removals,
      });
    }

    if (body.task === "swap") {
      const r = await askGemini(`Suggest ONE different ${body.slot} dish to replace "${body.current}" for: ${prefsText(body)}. Respond ONLY with JSON: {"name":"Dish name","note":"approx kcal and one key ingredient"}.`);
      if (!r?.name) throw new Error("No suggestion returned");
      return NextResponse.json({ name: String(r.name), note: String(r.note || "") });
    }

    if (body.task === "grocery") {
      const meals = (body.meals || []).slice(0, 21);
      if (!meals.length) return NextResponse.json({ error: "Plan some meals first." }, { status: 400 });
      const r = await askGemini(`Build one combined grocery list for these meals (one person, one week): ${meals.join("; ")}. Merge duplicates, include rough quantities, group by category (Vegetables, Fruits, Dairy, Grains, Protein, Pantry). Respond ONLY with JSON: [{"category":"Vegetables","items":["2 onions","500g tomatoes"]}].`);
      if (!Array.isArray(r)) throw new Error("Bad AI response");
      return NextResponse.json({ groups: r.map((g) => ({ category: String(g.category), items: (g.items || []).map(String) })) });
    }

    const meals = await askGemini(`Create a 7-day meal plan (Mon-Sun; Breakfast, Lunch, Dinner each day) for: ${prefsText(body)}. Vary dishes across the week. Respond ONLY with a JSON array of 21 objects: {"day":"Mon","slot":"Breakfast","name":"Dish name","note":"approx kcal and one key ingredient"}.`);
    const clean = (meals || [])
      .filter((m) => DAYS.includes(m.day) && SLOTS.includes(m.slot) && m.name)
      .map(({ day, slot, name, note }) => ({ day, slot, name: String(name), note: String(note || "") }));
    if (!clean.length) return NextResponse.json({ error: "AI returned no usable meals. Try again." }, { status: 502 });
    return NextResponse.json({ meals: clean });
  } catch (e) {
    return NextResponse.json({ error: e.message || "AI request failed. Try again." }, { status: 502 });
  }
}
