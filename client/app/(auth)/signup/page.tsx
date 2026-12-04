"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { API, ROUTES } from "@/lib/constants"
import { EMAIL_RE, PASSWORD_RE, authRequest } from "@/lib/auth"
import AuthShell from "@/components/auth/AuthShell"
import Field from "@/components/auth/Field"
import PasswordInput from "@/components/auth/PasswordInput"
import { FormError, SubmitButton } from "@/components/auth/FormFeedback"
import { inputClass, textLinkClass } from "@/components/auth/styles"

type FieldKey = "name" | "email" | "password" | "confirm"
type Errors = Partial<Record<FieldKey, string>>

function validate(values: Record<FieldKey, string>): Errors {
  const errors: Errors = {}
  if (!values.name.trim()) errors.name = "Enter your name."
  if (!EMAIL_RE.test(values.email)) errors.email = "Enter a valid email address."
  if (!PASSWORD_RE.test(values.password)) errors.password = "Use at least 8 characters, with a letter and a number."
  if (values.confirm !== values.password) errors.confirm = "Passwords don't match."
  return errors
}

export default function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("email")
    if (fromQuery) setEmail(fromQuery)
  }, [])

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    const next = validate({ name, email, password, confirm })
    setErrors(next)
    if (Object.keys(next).length) return

    setLoading(true)
    const result = await authRequest(API.signup, { name, email, password }, "Signup failed")
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    window.location.href = ROUTES.dashboard
  }

  const aria = (k: FieldKey) =>
    errors[k] ? { "aria-invalid": true as const, "aria-describedby": `${k}-error` } : {}

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free to use. Your first workflow takes about a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link href={ROUTES.login} className={textLinkClass}>
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field id="name" label="Name" error={errors.name}>
          <input
            id="name"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            {...aria("name")}
          />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            {...aria("email")}
          />
        </Field>
        <Field id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="8+ characters, a letter and a number"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            {...aria("password")}
          />
        </Field>
        <Field id="confirm" label="Confirm password" error={errors.confirm}>
          <PasswordInput
            id="confirm"
            autoComplete="new-password"
            placeholder="Type it again"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            {...aria("confirm")}
          />
        </Field>
        <FormError message={error} />
        <SubmitButton loading={loading} label="Create account" loadingLabel="Creating account…" />
      </form>
    </AuthShell>
  )
}
