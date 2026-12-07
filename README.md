# PlateWeek – AI Weekly Meal Planner
Next.js (App Router) + Tailwind CSS + React Context + TheMealDB API + Google Gemini.

## Run locally
```
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY (free at aistudio.google.com)
npm run dev
```
## Deploy
Push to GitHub, import into Vercel, and add GEMINI_API_KEY under Environment Variables.

## Where each requirement lives
- Context API: `context/MealPlanContext.js` (createContext, Provider, useContext via `useMealPlan`)
- CRUD: add (RecipeCard / AI), update note + remove (MealSlot), clear (Home)
- API + loading/error: `app/recipes/page.js`; AI route: `app/api/ai/route.js`
- Controlled form + validation: `components/AiPlanner.js`
- AI features: plan generator (`AiPlanner`), per-meal AI swap (`MealSlot`), AI grocery list (`app/grocery/page.js`); all call `app/api/ai/route.js`
- AI chatbot: `components/ChatBot.js` – nutritionist that reads your current plan from Context
- Routing: `/`, `/recipes`, `/grocery`; responsive Tailwind grids
