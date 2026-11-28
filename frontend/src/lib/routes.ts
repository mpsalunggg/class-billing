import type { Role } from "@/types/api"

export const ROUTES = {
  login: "/login",
  register: "/register",
  admin: {
    home: "/admin",
    classes: "/admin/classes",
    students: "/admin/students",
    invoices: "/admin/invoices",
    schedules: "/admin/schedules",
    logbooks: "/admin/logbooks",
    logbook: (id: string) => `/admin/logbooks/${id}`,
  },
  tutor: {
    home: "/tutor",
    logbook: "/tutor/logbook",
    earnings: "/tutor/earnings",
  },
  student: {
    home: "/student",
    catalogue: "/student/catalogue",
    invoices: "/student/invoices",
    logbook: (id: string) => `/student/logbooks/${id}`,
  },
} as const

export const ROLE_HOME: Record<Role, string> = {
  admin: ROUTES.admin.home,
  tutor: ROUTES.tutor.home,
  student: ROUTES.student.home,
}
