import { zodResolver } from "@hookform/resolvers/zod"
import { isAuthError } from "@supabase/supabase-js"
import { CircleAlert, Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { ROUTES } from "@/lib/routes"
import { useSignUp } from "../hooks/use-sign-up"
import { registerSchema, type RegisterValues } from "../schemas/register.schema"

function errorMessage(error: unknown) {
  if (isAuthError(error) && error.code === "user_already_exists") {
    return "An account with this email already exists. Sign in instead."
  }
  if (isAuthError(error) && error.code === "weak_password") return "Choose a stronger password."
  return "We couldn't create your account. Try again in a moment."
}

export function RegisterForm() {
  const signUp = useSignUp()
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  })
  const { errors } = form.formState
  // A session sends the user home through the guest guard; keep the button busy until then.
  const pending = signUp.isPending || signUp.data === true

  const onSubmit = form.handleSubmit((values) => signUp.mutate(values))

  if (signUp.data === false) {
    return (
      <Alert>
        <AlertDescription>
          Your account is created. <Link to={ROUTES.login} className="font-medium underline underline-offset-4">Sign in</Link> to
          continue.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FieldGroup>
        <Field data-invalid={Boolean(errors.fullName)}>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input
            id="fullName"
            autoComplete="name"
            autoFocus
            className="h-10"
            aria-invalid={Boolean(errors.fullName)}
            {...form.register("fullName")}
          />
          <FieldError errors={[errors.fullName]} />
        </Field>

        <Field data-invalid={Boolean(errors.email)}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            className="h-10"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <Field data-invalid={Boolean(errors.password)}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <InputGroup className="h-10">
            <InputGroupInput
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...form.register("password")}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <FieldError errors={[errors.password]} />
        </Field>

        <Field data-invalid={Boolean(errors.confirmPassword)}>
          <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            className="h-10"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...form.register("confirmPassword")}
          />
          <FieldError errors={[errors.confirmPassword]} />
        </Field>
      </FieldGroup>

      {signUp.isError && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden />
          <AlertDescription>{errorMessage(signUp.error)}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" className="h-10 w-full" disabled={pending}>
        {pending && <Spinner />}
        {pending ? "Creating account" : "Create account"}
      </Button>
    </form>
  )
}
