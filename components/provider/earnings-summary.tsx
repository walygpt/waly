"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, DollarSign, TrendingUp, Briefcase } from "lucide-react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { ServiceRequest } from "@/lib/types"

export function EarningsSummary() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalEarnings: 0,
    completedJobs: 0,
    pendingEarnings: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadEarnings()
    }
  }, [user])

  const loadEarnings = async () => {
    if (!user) return

    try {
      const q = query(collection(db, "serviceRequests"), where("providerId", "==", user.id))
      const snapshot = await getDocs(q)
      const jobs = snapshot.docs.map((doc) => doc.data() as ServiceRequest)

      const completed = jobs.filter((j) => j.status === "completed")
      const totalEarnings = completed.reduce((sum, j) => sum + (j.pricing?.providerEarnings || 0), 0)

      const pending = jobs.filter((j) => j.status !== "completed" && j.status !== "cancelled")
      const pendingEarnings = pending.reduce((sum, j) => sum + (j.pricing?.providerEarnings || 0), 0)

      setStats({
        totalEarnings,
        completedJobs: completed.length,
        pendingEarnings,
      })
    } catch (error) {
      console.error("[v0] Error loading earnings:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-500">{stats.totalEarnings.toLocaleString()} EGP</div>
          <p className="text-xs text-muted-foreground">From completed jobs</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed Jobs</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.completedJobs}</div>
          <p className="text-xs text-muted-foreground">Successfully finished</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Earnings</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.pendingEarnings.toLocaleString()} EGP</div>
          <p className="text-xs text-muted-foreground">From active jobs</p>
        </CardContent>
      </Card>
    </div>
  )
}
