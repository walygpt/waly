"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, MapPin, Phone, Mail } from "lucide-react"
import { collection, query, where, getDocs, doc, updateDoc, getDoc, addDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { ServiceRequest, User } from "@/lib/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function MyJobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<ServiceRequest[]>([])
  const [customers, setCustomers] = useState<Record<string, User>>({})
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    loadJobs()
  }, [user])

  const loadJobs = async () => {
    if (!user) return

    try {
      const q = query(collection(db, "serviceRequests"), where("providerId", "==", user.id))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as ServiceRequest)
      setJobs(data)

      // Load customer info
      const customerIds = [...new Set(data.map((job) => job.customerId))]
      const customerData: Record<string, User> = {}

      for (const customerId of customerIds) {
        const customerDoc = await getDoc(doc(db, "users", customerId))
        if (customerDoc.exists()) {
          customerData[customerId] = { id: customerId, ...customerDoc.data() } as User
        }
      }

      setCustomers(customerData)
    } catch (error) {
      console.error("[v0] Error loading jobs:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (jobId: string, newStatus: string) => {
    setUpdating(jobId)

    try {
      await updateDoc(doc(db, "serviceRequests", jobId), {
        status: newStatus,
        updatedAt: new Date(),
      })

      if (newStatus === "completed") {
        // Send a notification to the customer
        await addDoc(collection(db, "notifications"), {
          userId: jobs.find((j) => j.id === jobId)?.customerId,
          message: `Your service request (${jobId}) has been marked as completed by the provider.`,
          type: "job_completed",
          read: false,
          createdAt: new Date(),
        })
      }

      // Update local state
      setJobs(jobs.map((job) => (job.id === jobId ? { ...job, status: newStatus as any } : job)))
    } catch (error) {
      console.error("[v0] Error updating status:", error)
    } finally {
      setUpdating(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      accepted: "secondary",
      on_the_way: "default",
      arrived: "default",
      in_progress: "default",
      completed: "default",
      cancelled: "destructive",
    }

    return (
      <Badge variant={variants[status] || "secondary"} className="capitalize">
        {status.replace("_", " ")}
      </Badge>
    )
  }

  return (
    <div className="space-y-4">
      {jobs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-center text-muted-foreground">No active jobs</p>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Accept jobs from the Available Jobs tab to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        jobs.map((job) => {
          const customer = customers[job.customerId]

          return (
            <Card key={job.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="capitalize">{job.serviceType.replace("_", " ")}</CardTitle>
                    <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {job.location.address}
                    </div>
                  </div>
                  {getStatusBadge(job.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium">Problem Description</div>
                  <p className="mt-1 text-sm text-muted-foreground">{job.description}</p>
                </div>

                {customer && (
                  <div className="rounded-lg border border-border/40 bg-muted/30 p-3">
                    <div className="mb-2 text-sm font-medium">Customer Information</div>
                    <div className="space-y-1">
                      <div className="text-sm">{customer.name}</div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {customer.phone}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Mail className="h-3 w-3" />
                        {customer.email}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-lg border border-border/40 bg-muted/30 p-3">
                  <span className="text-sm font-medium">Your Earnings</span>
                  <span className="text-lg font-bold text-green-500">{job.pricing.providerEarnings} EGP</span>
                </div>

                {job.status !== "completed" && job.status !== "cancelled" && (
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Update Job Status</div>
                    <Select
                      value={job.status}
                      onValueChange={(value) => handleStatusUpdate(job.id, value)}
                      disabled={updating === job.id}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="on_the_way">On the Way</SelectItem>
                        <SelectItem value="arrived">Arrived</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })
      )}
    </div>
  )
}
