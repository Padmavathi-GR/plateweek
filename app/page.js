"use client";
import { DAYS, SLOTS, useMealPlan } from "@/context/MealPlanContext";
import AiPlanner from "@/components/AiPlanner";
import MealSlot from "@/components/MealSlot";

export default function Home() {
  const { plan, loaded, clearPlan } = useMealPlan();

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My week</h1>
        {plan.length > 0 && <button className="btn-ghost" onClick={clearPlan}>Clear week</button>}
      </div>
      <AiPlanner />
      {!loaded ? <p>Loading your plan…</p> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {DAYS.map((day) => (
            <div key={day} className="space-y-2 rounded-xl bg-ink/5 p-2">
              <h2 className="px-1 text-sm font-semibold">{day}</h2>
              {SLOTS.map((slot) => (
                <MealSlot key={slot} slot={slot} meal={plan.find((m) => m.day === day && m.slot === slot)} />
              ))}
            </div>
          ))}
        </div>
      )}
      {loaded && plan.length === 0 && <p className="mt-4 text-sm text-ink/70">Your week is empty. Generate a plan above or add meals from Find recipes.</p>}
    </section>
  );
}
