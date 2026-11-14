import type { RouteObject } from "react-router"
import { EarningsPage } from "@/features/earnings"
import { TutorSchedulePage } from "@/features/lessons"
import { LogbookEditorPage } from "@/features/logbooks"
import { AppLayout } from "../layouts/app-layout"
import { RequireRole } from "./guards/require-role"
import { ROUTES } from "@/lib/routes"

export const tutorRoutes: RouteObject = {
  path: ROUTES.tutor.home,
  element: <RequireRole role="tutor" />,
  children: [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <TutorSchedulePage /> },
        { path: ROUTES.tutor.logbook, element: <LogbookEditorPage /> },
        { path: ROUTES.tutor.earnings, element: <EarningsPage /> },
      ],
    },
  ],
}
