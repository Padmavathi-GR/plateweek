import "./globals.css";
import { MealPlanProvider } from "@/context/MealPlanContext";
import Navbar from "@/components/Navbar";
import ChatBot from "@/components/ChatBot";

export const metadata = { title: "PlateWeek – weekly meal planner", description: "Plan a week of meals with AI help." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <MealPlanProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
          <ChatBot />
        </MealPlanProvider>
      </body>
    </html>
  );
}
