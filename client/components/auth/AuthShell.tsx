import Logo from "@/components/site/Logo"
import AuthPanel from "./AuthPanel"

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh bg-white font-sans text-neutral-950">
      <div className="flex w-full flex-col px-5 py-6 sm:px-10 lg:w-[52%]">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[32px] font-medium leading-tight tracking-[-0.03em]">{title}</h1>
            <p className="mt-2 text-[15px] text-neutral-500">{subtitle}</p>
            <div className="mt-8">{children}</div>
            <div className="mt-8 text-center text-[14px] text-neutral-500">{footer}</div>
          </div>
        </div>
      </div>
      <AuthPanel />
    </div>
  )
}
