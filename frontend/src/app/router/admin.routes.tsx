import type { RouteObject } from "react-router"
import { ClassesPage } from "@/features/classes"
import { DashboardPage } from "@/features/dashboard"
import { InvoicesPage } from "@/features/invoices"
import { AllLessonsPage } from "@/features/lessons"
import { LogbookReviewPage, LogbooksPage } from "@/features/logbooks"
import { StudentsPage } from "@/features/students"
import { ROUTES } from "@/lib/routes"
import { AppLayout } from "../layouts/app-layout"
import { RequireRole } from "./guards/require-role"

export const adminRoutes: RouteObject = {
  path: ROUTES.admin.home,
  element: <RequireRole role="admin" />,
  children: [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: ROUTES.admin.classes, element: <ClassesPage /> },
        { path: ROUTES.admin.students, element: <StudentsPage /> },
        { path: ROUTES.admin.invoices, element: <InvoicesPage /> },
        { path: ROUTES.admin.schedules, element: <AllLessonsPage /> },
        { path: ROUTES.admin.logbooks, element: <LogbooksPage /> },
        { path: `${ROUTES.admin.logbooks}/:logbookId`, element: <LogbookReviewPage /> },
      ],
    },
  ],
}
