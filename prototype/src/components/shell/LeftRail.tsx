"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  Headset,
  Bell,
  Home,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { Avatar } from "@/components/ui/chips";
import { useToast } from "@/components/ui/toast";
import { STUDENT } from "@/data/clock";
import { cn } from "@/lib/cn";

export type NavItem = { label: string; href?: string; icon: LucideIcon; match?: (p: string) => boolean };

export const NAV: NavItem[] = [
  { label: "Dashboard", href: "/", icon: Home, match: (p) => p === "/" },
  { label: "Courses", href: "/courses", icon: BookOpen, match: (p) => p.startsWith("/courses") || p.startsWith("/sessions") },
  { label: "Placement", icon: GraduationCap },
  { label: "Assignments", href: "/assignments", icon: ClipboardList, match: (p) => p.startsWith("/assignments") || p.startsWith("/forms") },
  { label: "Schedule", href: "/schedule", icon: CalendarDays, match: (p) => p.startsWith("/schedule") },
  { label: "Notifications", href: "/notifications", icon: Bell, match: (p) => p.startsWith("/notifications") },
  { label: "Support", icon: Headset },
];

/** Left rail: width 64, --bg, padding 6. Icon buttons with tooltips; active icon tinted amber. */
export function LeftRail() {
  const pathname = usePathname();
  const { show } = useToast();

  return (
    <nav
      aria-label="Main"
      className="fixed bottom-0 left-0 top-[82px] z-30 hidden w-16 flex-col items-center justify-between bg-bg p-1.5 pb-4 md:flex"
    >
      <ul className="flex flex-col items-center gap-2 pt-1">
        {NAV.map((item) => {
          const active = item.match?.(pathname) ?? false;
          const cls = cn(
            "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
            active ? "bg-accent-10 text-accent" : "text-text-1 hover:bg-chip",
          );
          const icon = <item.icon size={18} strokeWidth={1.5} aria-hidden />;
          return (
            <li key={item.label}>
              <Tooltip label={item.label} side="right">
                {item.href ? (
                  <Link
                    href={item.href}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={cls}
                    data-testid={`rail-${item.label.toLowerCase()}`}
                  >
                    {icon}
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-label={`${item.label} (not part of this prototype)`}
                    className={cls}
                    onClick={() => show({ message: `${item.label} isn't part of this prototype.` })}
                  >
                    {icon}
                  </button>
                )}
              </Tooltip>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col items-center gap-3">
        <Tooltip label="Profile" side="right">
          <button type="button" aria-label="Profile" className="rounded-full" onClick={() => show({ message: "Profile isn't part of this prototype." })}>
            <Avatar name={STUDENT.fullName} size={32} />
          </button>
        </Tooltip>
        <Tooltip label="Log out" side="right">
          <button
            type="button"
            aria-label="Log out"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-text-1 hover:bg-chip"
            onClick={() => show({ message: "Log out is turned off in the prototype." })}
          >
            <LogOut size={18} strokeWidth={1.5} />
          </button>
        </Tooltip>
      </div>
    </nav>
  );
}
