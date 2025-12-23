"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ServiceRequestForm } from "@/components/customer/service-request-form"

export default function NewRequestPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!user || user.role !== "customer")) {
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
      <header className="border-b border-border/40">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/customer/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1 bg-muted/20">
        <div className="container mx-auto max-w-3xl px-4 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Request a Service</h1>
            <p className="mt-2 text-muted-foreground">
              Describe your problem and our AI will analyze it to find the best solution
            </p>
          </div>

          <ServiceRequestForm />
        </div>
      </main>
    </div>
  )
}
