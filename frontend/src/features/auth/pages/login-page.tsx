import { BrandLogo } from "@/components/shared/brand-logo"
import { LoginForm } from "../components/login-form"

export function LoginPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-5 text-center">
        <BrandLogo showWordmark={false} logoClassName="h-16" />
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Star Generation</p>
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">Sign in</h1>
          <p className="text-muted-foreground">Use the account your admin set up for you.</p>
        </div>
      </div>

      <LoginForm />

      <p className="text-center text-sm text-muted-foreground">Forgot your password? Ask your admin to reset it.</p>
    </div>
  )
}
