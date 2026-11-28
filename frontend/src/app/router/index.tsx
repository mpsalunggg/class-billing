import { createBrowserRouter } from "react-router"
import { LoginPage, RegisterPage } from "@/features/auth"
import { AuthLayout } from "../layouts/auth-layout"
import { ErrorPage } from "../pages/error-page"
import { NotFoundPage } from "../pages/not-found-page"
import { adminRoutes } from "./admin.routes"
import { RedirectByRole } from "./guards/redirect-by-role"
import { RequireAuth } from "./guards/require-auth"
import { RequireGuest } from "./guards/require-guest"
import { ROUTES } from "@/lib/routes"
import { studentRoutes } from "./student.routes"
import { tutorRoutes } from "./tutor.routes"

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <RequireGuest />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: ROUTES.login, element: <LoginPage /> },
              { path: ROUTES.register, element: <RegisterPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [{ path: "/", element: <RedirectByRole /> }, adminRoutes, tutorRoutes, studentRoutes],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
])
