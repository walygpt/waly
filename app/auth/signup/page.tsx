import Link from "next/link"
import Image from "next/image"
import { Logo } from "@/components/logo"
import { Suspense } from "react"
import { SignUpForm } from "@/components/auth/signup-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"

export const dynamic = "force-dynamic"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0 rtl:rotate-180" />
              <span className="hidden sm:inline">Back</span>
            </Link>
          </Button>
          <Image
            src="/logo.png"
            alt="WALY Logo"
            width={100}
            height={28}
            className="h-7 w-auto absolute left-1/2 -translate-x-1/2"
          />
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-3xl font-bold tracking-tight">إنشاء حساب</h1>
            <p className="text-muted-foreground">انضم إلى والي وابدأ اليوم</p>
          </div>

          <div className="rounded-xl border border-border/40 bg-card p-8 shadow-sm">
            <Suspense
              fallback={
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              }
            >
              <SignUpForm />
            </Suspense>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">لديك حساب بالفعل؟ </span>
              <Link href="/auth/signin" className="font-medium text-foreground hover:underline">
                تسجيل الدخول
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
