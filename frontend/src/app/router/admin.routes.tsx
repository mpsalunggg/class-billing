import type { RouteObject } from "react-router"
import { AppLayout } from "../layouts/app-layout"
import { PlaceholderPage } from "../pages/placeholder-page"
import { RequireRole } from "./guards/require-role"
import { ROUTES } from "./routes"

export const adminRoutes: RouteObject = {
  path: ROUTES.admin.home,
  element: <RequireRole role="admin" />,
  children: [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <PlaceholderPage /> },
        { path: ROUTES.admin.classes, element: <PlaceholderPage /> },
        { path: ROUTES.admin.students, element: <PlaceholderPage /> },
        { path: ROUTES.admin.invoices, element: <PlaceholderPage /> },
        { path: ROUTES.admin.schedules, element: <PlaceholderPage /> },
        { path: ROUTES.admin.logbooks, element: <PlaceholderPage /> },
      ],
    },
  ],
}
