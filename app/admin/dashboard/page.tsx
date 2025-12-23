"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, BarChart3, Users, FileText } from "lucide-react"
import Image from "next/image"
import { PlatformStats } from "@/components/admin/platform-stats"
import { UsersList } from "@/components/admin/users-list"
import { AllRequests } from "@/components/admin/all-requests"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"
import { Logo } from "@/components/logo"

export default function AdminDashboard() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("stats")

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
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
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-xs font-medium text-muted-foreground border-r border-border pr-2 mr-2 rtl:border-l rtl:border-r-0 rtl:pl-2 rtl:pr-0 rtl:ml-2 rtl:mr-0">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user.name}</span>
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
            <h1 className="text-3xl font-bold tracking-tight">لوحة الإدارة</h1>
            <p className="mt-1.5 text-muted-foreground">إدارة منصة والي</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-2xl grid-cols-3 h-11">
              <TabsTrigger value="stats" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">الإحصائيات</span>
                <span className="sm:hidden">إحصائيات</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">المستخدمون</span>
                <span className="sm:hidden">مستخدمون</span>
              </TabsTrigger>
              <TabsTrigger value="requests" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">الطلبات</span>
                <span className="sm:hidden">طلبات</span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-8">
              <TabsContent value="stats">
                <PlatformStats />
              </TabsContent>

              <TabsContent value="users">
                <UsersList />
              </TabsContent>

              <TabsContent value="requests">
                <AllRequests />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
