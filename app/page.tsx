"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useLanguage } from "@/lib/language-context"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"

export default function HomePage() {
  const { user, loading } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "customer") {
        router.push("/customer/dashboard")
      } else if (user.role === "provider") {
        router.push("/provider/dashboard")
      } else if (user.role === "admin") {
        router.push("/admin/dashboard")
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Logo width={120} height={32} className="h-8 w-auto" />
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/auth/signin">{t("nav.signin")}</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/auth/signup">{t("nav.signup")}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-24 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-block rounded-full border border-border/40 bg-muted/50 px-4 py-1.5 text-sm text-muted-foreground">
              {t("home.badge")}
            </div>
            <h1 className="mb-6 text-balance text-5xl font-bold leading-tight tracking-tight md:text-6xl lg:text-7xl">
              {t("home.hero.title")}
            </h1>
            <p className="mb-10 text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
              {t("home.hero.description")}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button size="lg" className="text-base h-12 px-8" asChild>
                <Link href="/auth/signup?role=customer">{t("home.cta.customer")}</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base h-12 px-8 bg-transparent" asChild>
                <Link href="/auth/signup?role=provider">{t("home.cta.provider")}</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="border-t border-border/40 bg-muted/30 py-24">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 md:grid-cols-3">
              <div className="flex flex-col gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold">{t("feature.matching.title")}</h3>
                <p className="text-muted-foreground leading-relaxed">{t("feature.matching.desc")}</p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold">{t("feature.payment.title")}</h3>
                <p className="text-muted-foreground leading-relaxed">{t("feature.payment.desc")}</p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold">{t("feature.verified.title")}</h3>
                <p className="text-muted-foreground leading-relaxed">{t("feature.verified.desc")}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-24">
          <div className="mx-auto max-w-2xl rounded-2xl border border-border/40 bg-card/50 backdrop-blur p-10 text-center md:p-16">
            <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">{t("cta.title")}</h2>
            <p className="mb-8 text-lg text-muted-foreground leading-relaxed">{t("cta.description")}</p>
            <Button size="lg" className="text-base h-12 px-8" asChild>
              <Link href="/auth/signup">{t("cta.button")}</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 bg-muted/30 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>{t("footer.copyright")}</p>
        </div>
      </footer>
    </div>
  )
}
