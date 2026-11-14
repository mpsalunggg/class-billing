import type { RouteObject } from "react-router"
import { CataloguePage } from "@/features/classes"
import { MyInvoicesPage } from "@/features/invoices"
import { LogbookReaderPage } from "@/features/logbooks"
import { MyClassesPage } from "@/features/students"
import { ROUTES } from "@/lib/routes"
import { AppLayout } from "../layouts/app-layout"
import { RequireRole } from "./guards/require-role"

export const studentRoutes: RouteObject = {
  path: ROUTES.student.home,
  element: <RequireRole role="student" />,
  children: [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <MyClassesPage /> },
        { path: ROUTES.student.catalogue, element: <CataloguePage /> },
        { path: ROUTES.student.invoices, element: <MyInvoicesPage /> },
        { path: `${ROUTES.student.home}/logbooks/:logbookId`, element: <LogbookReaderPage /> },
      ],
    },
  ],
}
