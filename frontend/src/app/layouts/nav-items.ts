import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  House,
  LayoutDashboard,
  LayoutGrid,
  Receipt,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import type { Role } from "@/types/api"
import { ROUTES } from "../router/routes"

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  description: string
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  tutor: "Tutor",
  student: "Student",
}

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  admin: [
    {
      label: "Dashboard",
      to: ROUTES.admin.home,
      icon: LayoutDashboard,
      description: "What needs your attention today, and how each class is doing.",
    },
    { label: "Classes", to: ROUTES.admin.classes, icon: BookOpen, description: "Rates, capacity and tutor for each class." },
    { label: "Students", to: ROUTES.admin.students, icon: Users, description: "Every student's classes and hours left." },
    {
      label: "Invoices",
      to: ROUTES.admin.invoices,
      icon: Receipt,
      description: "Unpaid, paid and void invoices for every student.",
    },
    { label: "Schedules", to: ROUTES.admin.schedules, icon: CalendarDays, description: "All lessons across classes, in WIB." },
    {
      label: "Logbooks",
      to: ROUTES.admin.logbooks,
      icon: ClipboardList,
      description: "Monthly logbooks waiting for your review, and past ones.",
    },
  ],
  tutor: [
    { label: "Schedule", to: ROUTES.tutor.home, icon: CalendarDays, description: "Your upcoming and past lessons, in WIB." },
    {
      label: "Logbook",
      to: ROUTES.tutor.logbook,
      icon: ClipboardList,
      description: "Write an entry after each lesson, then submit the month when it ends.",
    },
    {
      label: "Earnings",
      to: ROUTES.tutor.earnings,
      icon: Wallet,
      description: "What you've earned per lesson, and what's waiting for approval.",
    },
  ],
  student: [
    { label: "My class", to: ROUTES.student.home, icon: House, description: "Your schedule, hours left and approved logbooks." },
    {
      label: "Find a class",
      to: ROUTES.student.catalogue,
      icon: LayoutGrid,
      description: "Classes with open seats. Enrolling gives you an invoice for one package.",
    },
    { label: "Invoices", to: ROUTES.student.invoices, icon: Receipt, description: "Your invoices and whether they're paid." },
  ],
}

export function findNavItem(pathname: string): NavItem | undefined {
  return Object.values(NAV_ITEMS)
    .flat()
    .find((item) => item.to === pathname.replace(/\/$/, ""))
}
