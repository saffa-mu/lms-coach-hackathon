import { ScheduleCard } from "@/components/calendar/ScheduleCard";
import { QuickCards, CareerCoachCard } from "@/components/dashboard/QuickCards";
import { BottomPanels, GreetingCard } from "@/components/dashboard/BottomPanels";
import { TodayStripRouted } from "@/components/today/TodayStrip";
import { TodoPanel } from "@/components/todo/TodoPanel";

/**
 * S1 · Dashboard "Coach Today".
 * Desktop (≥1024): quick cards → Today strip → Schedule (2/3) + sticky To-Do (1/3) → bottom panels.
 * Mobile (<768): greeting → Today strip → To-Do → Schedule → bottom panels → Career Coach (below the fold).
 */
export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 pt-3 md:grid md:grid-cols-1 lg:grid-cols-12 lg:gap-4">
      <GreetingCard className="order-0 md:hidden" />
      <QuickCards className="hidden md:grid md:order-1 lg:col-span-12" />
      <TodayStripRouted className="order-1 md:order-2 lg:col-span-12" />
      <div className="order-3 min-w-0 md:order-3 lg:col-span-7 xl:col-span-8">
        <ScheduleCard />
      </div>
      <TodoPanel className="order-2 md:order-4 lg:sticky lg:top-[94px] lg:col-span-5 xl:col-span-4 lg:max-h-[calc(100vh-106px)] lg:self-start" />
      <BottomPanels className="order-4 md:order-5 lg:col-span-12" />
      <CareerCoachCard className="order-5 md:hidden" />
    </div>
  );
}
