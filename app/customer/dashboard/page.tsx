"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Plus, Clock, CheckCircle, XCircle, DollarSign } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { collection, query, where, getDocs, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { ServiceRequest } from "@/lib/types"
import { ThemeToggle } from "@/components/theme-toggle"
import { LanguageToggle } from "@/components/language-toggle"\nimport { Logo } from "@/components/logo"

export default function CustomerDashboard() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loadingRequests, setLoadingRequests] = useState(true)

  useEffect(() => {
    if (!loading && (!user || user.role !== "customer")) {
      router.push("/")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadRequests()
    }
  }, [user])

  const loadRequests = async () => {
    if (!user) return

    try {
      const q = query(
        collection(db, "serviceRequests"),
        where("customerId", "==", user.id),
        orderBy("createdAt", "desc"),
      )
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as ServiceRequest)
      setRequests(data)
    } catch (error) {
      console.error("[v0] Error loading requests:", error)
    } finally {
      setLoadingRequests(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "cancelled":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />
    }
  }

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
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">طلبات الخدمة</h1>
              <p className="mt-1 text-muted-foreground">إدارة جميع طلباتك</p>
            </div>
            <Button size="lg" asChild>
              <Link href="/customer/new-request">
                <Plus className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                طلب جديد
              </Link>
            </Button>
          </div>

          {loadingRequests ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : requests.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <Plus className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">لا توجد طلبات بعد</h3>
                <p className="mb-6 text-center text-sm text-muted-foreground max-w-sm">
                  ابدأ بإنشاء طلب خدمة جديد وسنوصلك بأفضل مقدمي الخدمات
                </p>
                <Button size="lg" asChild>
                  <Link href="/customer/new-request">
                    <Plus className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0" />
                    إنشاء أول طلب
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {requests.map((request) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="capitalize text-xl">{request.serviceType.replace("_", " ")}</CardTitle>
                        <p className="mt-1.5 text-sm text-muted-foreground">{request.location.address}</p>
                      </div>
                      <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5">
                        {getStatusIcon(request.status)}
                        <span className="text-sm font-medium capitalize">{request.status.replace("_", " ")}</span>
                      </div>
                      {request.status === "completed" && (
                        <div className="flex items-center gap-2 rounded-lg bg-green-500/10 px-3 py-1.5 text-green-600">
                          <DollarSign className="h-4 w-4" />
                          <span className="text-sm font-medium">Paid</span>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-4 text-sm leading-relaxed">{request.description}</p>
                    <div className="flex items-center justify-between border-t border-border pt-4">
                      <span className="text-2xl font-bold">{request.pricing.totalPrice} ج.م</span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(request.createdAt).toLocaleDateString("ar-EG")}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
