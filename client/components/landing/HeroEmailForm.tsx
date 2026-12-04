"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { ROUTES } from "@/lib/constants"

export default function HeroEmailForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")

  const submit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const value = email.trim()
    router.push(value ? `${ROUTES.signup}?email=${encodeURIComponent(value)}` : ROUTES.signup)
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto flex w-full max-w-[520px] items-center gap-2 rounded-[20px] border border-black/[0.08] bg-white p-1.5 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.25)]"
    >
      <label htmlFor="hero-email" className="sr-only">
        Email address
      </label>
      <input
        id="hero-email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="min-w-0 flex-1 bg-transparent px-4 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400 sm:text-[16px]"
      />
      <button
        type="submit"
        className="shrink-0 rounded-[14px] bg-neutral-950 px-4 py-3 text-[14px] font-medium text-white transition-transform active:scale-[0.98] sm:px-6"
      >
        Start building
      </button>
    </form>
  )
}
