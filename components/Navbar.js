"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMealPlan } from "@/context/MealPlanContext";

const links = [{ href: "/", label: "My week" }, { href: "/recipes", label: "Find recipes" }, { href: "/grocery", label: "Grocery list" }];

export default function Navbar() {
  const path = usePathname();
  const { plan } = useMealPlan();
  return (
    <header className="border-b border-ink/10 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="text-lg font-bold text-leaf">PlateWeek</span>
        <ul className="flex items-center gap-1">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={`rounded-lg px-3 py-2 text-sm font-medium ${path === href ? "bg-leaf text-white" : "hover:bg-mist"}`}>{label}</Link>
            </li>
          ))}
          <li className="ml-2 text-xs text-ink/60">{plan.length}/21 meals planned</li>
        </ul>
      </nav>
    </header>
  );
}
