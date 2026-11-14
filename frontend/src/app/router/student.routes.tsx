import type { RouteObject } from "react-router"
import { AppLayout } from "../layouts/app-layout"
import { PlaceholderPage } from "../pages/placeholder-page"
import { RequireRole } from "./guards/require-role"
import { ROUTES } from "@/lib/routes"

export const studentRoutes: RouteObject = {
  path: ROUTES.student.home,
  element: <RequireRole role="student" />,
  children: [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <PlaceholderPage /> },
        { path: ROUTES.student.catalogue, element: <PlaceholderPage /> },
        { path: ROUTES.student.invoices, element: <PlaceholderPage /> },
      ],
    },
  ],
}
