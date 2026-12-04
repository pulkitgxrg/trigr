"use client"

import Link from "next/link"
import { useState } from "react"
import { API, APP_NAME, ROUTES } from "@/lib/constants"
import { authRequest } from "@/lib/auth"
import AuthShell from "@/components/auth/AuthShell"
import Field from "@/components/auth/Field"
import PasswordInput from "@/components/auth/PasswordInput"
import { FormError, SubmitButton } from "@/components/auth/FormFeedback"
import { inputClass, textLinkClass } from "@/components/auth/styles"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    if (!email || !password) {
      setError("Enter your email and password.")
      return
    }
    setLoading(true)
    const result = await authRequest(API.login, { email, password }, "Login failed")
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    window.location.href = ROUTES.dashboard
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see and edit your workflows."
      footer={
        <>
          New to {APP_NAME}?{" "}
          <Link href={ROUTES.signup} className={textLinkClass}>
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field id="email" label="Email">
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field id="password" label="Password">
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <FormError message={error} />
        <SubmitButton loading={loading} label="Log in" loadingLabel="Logging in…" />
      </form>
    </AuthShell>
  )
}
