"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { roleLabel, type UserRole } from "@/lib/rbac";

const NAV: Record<UserRole, { href: string; label: string }[]> = {
  proprietress: [
    { href: "/proprietress", label: "Overview" },
    { href: "/proprietress/pupils", label: "Pupils" },
    { href: "/proprietress/pupils/promote", label: "Promote Pupils" },
    { href: "/proprietress/classes", label: "Classes" },
    { href: "/proprietress/subjects", label: "Subjects" },
    { href: "/proprietress/terms", label: "Terms & Grading" },
    { href: "/proprietress/staff", label: "Staff" },
    { href: "/proprietress/staff/attendance-register", label: "Attendance Register" },
    { href: "/proprietress/staff/leave-requests", label: "Leave Requests" },
    { href: "/proprietress/fees", label: "Fees" },
    { href: "/proprietress/announcements", label: "Announcements" },
    { href: "/proprietress/messages", label: "Messages" },
    { href: "/proprietress/calendar", label: "Calendar" },
    { href: "/proprietress/meetings", label: "PTA & Meetings" },
    { href: "/proprietress/bus/routes", label: "Bus Routes" },
    { href: "/proprietress/bus/sos", label: "Bus SOS Alerts" },
    { href: "/staff/attendance", label: "My Attendance" },
    { href: "/staff/leave", label: "My Leave" },
  ],
  admin: [
    { href: "/admin", label: "Fees Overview" },
    { href: "/admin/staff/attendance-register", label: "Attendance Register" },
    { href: "/admin/staff/leave-requests", label: "Leave Requests" },
    { href: "/admin/calendar", label: "Calendar" },
    { href: "/admin/meetings", label: "PTA & Meetings" },
    { href: "/admin/bus/routes", label: "Bus Routes" },
    { href: "/admin/bus/sos", label: "Bus SOS Alerts" },
    { href: "/staff/attendance", label: "My Attendance" },
    { href: "/staff/leave", label: "My Leave" },
  ],
  class_teacher: [
    { href: "/teacher", label: "My Class" },
    { href: "/teacher/attendance", label: "Attendance" },
    { href: "/teacher/scores", label: "Scores" },
    { href: "/teacher/report-cards", label: "Report Cards" },
    { href: "/teacher/messages", label: "Messages" },
    { href: "/teacher/calendar", label: "Calendar" },
    { href: "/teacher/homework", label: "Homework" },
    { href: "/teacher/meetings", label: "PTA & Meetings" },
    { href: "/staff/attendance", label: "My Attendance" },
    { href: "/staff/leave", label: "My Leave" },
  ],
  subject_teacher: [
    { href: "/teacher", label: "My Subjects" },
    { href: "/teacher/scores", label: "Scores" },
    { href: "/teacher/messages", label: "Messages" },
    { href: "/teacher/calendar", label: "Calendar" },
    { href: "/teacher/homework", label: "Homework" },
    { href: "/teacher/meetings", label: "PTA & Meetings" },
    { href: "/staff/attendance", label: "My Attendance" },
    { href: "/staff/leave", label: "My Leave" },
  ],
  parent: [
    { href: "/parent", label: "My Children" },
    { href: "/parent/fees", label: "Fees" },
    { href: "/parent/messages", label: "Messages" },
    { href: "/parent/announcements", label: "Announcements" },
    { href: "/parent/calendar", label: "Calendar" },
    { href: "/parent/homework", label: "Homework" },
    { href: "/parent/meetings", label: "PTA & Meetings" },
    { href: "/parent/bus", label: "Bus Tracking" },
    { href: "/parent/bus/history", label: "Bus History" },
  ],
  bus_driver_attendant: [
    { href: "/driver", label: "My Route" },
    { href: "/driver/manifest", label: "Manifest" },
    { href: "/staff/attendance", label: "My Attendance" },
    { href: "/staff/leave", label: "My Leave" },
  ],
};

export function Sidebar({ role, fullName }: { role: UserRole; fullName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = NAV[role];

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-4">
        <p className="text-sm font-semibold text-slate-900">School App</p>
        <p className="mt-0.5 text-xs text-slate-500">{roleLabel(role)}</p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-4 py-3">
        <p className="truncate text-xs text-slate-500">{fullName}</p>
        <button
          onClick={handleSignOut}
          className="mt-2 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
