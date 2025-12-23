"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Users, Briefcase, DollarSign, TrendingUp } from "lucide-react"
import { collection, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"

export function PlatformStats() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCustomers: 0,
    totalProviders: 0,
    totalRequests: 0,
    completedRequests: 0,
    totalRevenue: 0,
    platformEarnings: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      // Get all users
      const usersSnapshot = await getDocs(collection(db, "users"))
      const users = usersSnapshot.docs.map((doc) => doc.data())

      const totalCustomers = users.filter((u) => u.role === "customer").length
      const totalProviders = users.filter((u) => u.role === "provider").length

      // Get all service requests
      const requestsSnapshot = await getDocs(collection(db, "serviceRequests"))
      const requests = requestsSnapshot.docs.map((doc) => doc.data())

      const completedRequests = requests.filter((r) => r.status === "completed").length

      // Calculate revenue
      const totalRevenue = requests.reduce((sum, r) => sum + (r.pricing?.totalPrice || 0), 0)
      const platformEarnings = requests.reduce((sum, r) => sum + (r.pricing?.platformFee || 0), 0)

      setStats({
        totalUsers: users.length,
        totalCustomers,
        totalProviders,
        totalRequests: requests.length,
        completedRequests,
        totalRevenue,
        platformEarnings,
      })
    } catch (error) {
      console.error("[v0] Error loading stats:", error)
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
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalUsers}</div>
          <p className="text-xs text-muted-foreground">
            {stats.totalCustomers} customers, {stats.totalProviders} providers
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Service Requests</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalRequests}</div>
          <p className="text-xs text-muted-foreground">{stats.completedRequests} completed</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString()} EGP</div>
          <p className="text-xs text-muted-foreground">From all transactions</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Platform Earnings</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.platformEarnings.toLocaleString()} EGP</div>
          <p className="text-xs text-muted-foreground">25% commission</p>
        </CardContent>
      </Card>
    </div>
  )
}
