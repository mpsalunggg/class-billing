import { Link } from "react-router"
import { BrandLogo } from "@/components/shared/brand-logo"
import { ROUTES } from "@/lib/routes"
import { RegisterForm } from "../components/register-form"

export function RegisterPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-5 text-center">
        <BrandLogo showWordmark={false} logoClassName="h-16" />
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Star Generation</p>
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">Create a student account</h1>
          <p className="text-muted-foreground">Register to find a class and enroll.</p>
        </div>
      </div>

      <RegisterForm />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to={ROUTES.login} className="font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
