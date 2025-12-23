"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Briefcase, ListChecks } from "lucide-react"
import Image from "next/image"
import { AvailableJobs } from "@/components/provider/available-jobs"
import { MyJobs } from "@/components/provider/my-jobs"
import { EarningsSummary } from "@/components/provider/earnings-summary"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { Logo } from "@/components/logo"

export default function ProviderDashboard() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("available")

  useEffect(() => {
    if (!loading && (!user || user.role !== "provider")) {
      router.push("/")
    }
  }, [user, loading, router])

  if (loading || !user) {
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
          <Logo />
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">مرحباً، {user.name}</span>
            <LanguageToggle />
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">لوحة مقدم الخدمة</h1>
            <p className="mt-1.5 text-muted-foreground">إدارة الأعمال والأرباح</p>
          </div>

          <div className="mb-8">
            <EarningsSummary />
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-md grid-cols-2 h-11">
              <TabsTrigger value="available" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                <span className="hidden sm:inline">الأعمال المتاحة</span>
                <span className="sm:hidden">متاح</span>
              </TabsTrigger>
              <TabsTrigger value="my-jobs" className="flex items-center gap-2">
                <ListChecks className="h-4 w-4" />
                <span className="hidden sm:inline">أعمالي</span>
                <span className="sm:hidden">أعمالي</span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-8">
              <TabsContent value="available">
                <AvailableJobs />
              </TabsContent>

              <TabsContent value="my-jobs">
                <MyJobs />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
