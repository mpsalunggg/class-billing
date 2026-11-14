import type { RouteObject } from "react-router"
import { AppLayout } from "../layouts/app-layout"
import { PlaceholderPage } from "../pages/placeholder-page"
import { RequireRole } from "./guards/require-role"
import { ROUTES } from "@/lib/routes"

export const tutorRoutes: RouteObject = {
  path: ROUTES.tutor.home,
  element: <RequireRole role="tutor" />,
  children: [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <PlaceholderPage /> },
        { path: ROUTES.tutor.logbook, element: <PlaceholderPage /> },
        { path: ROUTES.tutor.earnings, element: <PlaceholderPage /> },
      ],
    },
  ],
}
