import { Link } from "react-router"
import { BrandLogo } from "@/components/shared/brand-logo"
import { ROUTES } from "@/lib/routes"
import { LoginForm } from "../components/login-form"

export function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-5 text-center">
        <BrandLogo showWordmark={false} logoClassName="h-16" />
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Star Generation</p>
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">Sign in</h1>
          <p className="text-muted-foreground">Sign in with your email and password.</p>
        </div>
      </div>

      <LoginForm />

      <div className="space-y-2 text-center text-sm text-muted-foreground">
        <p>
          New student?{" "}
          <Link to={ROUTES.register} className="font-medium text-foreground underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
        <p>Forgot your password? Ask your admin to reset it.</p>
      </div>
    </div>
  )
}
