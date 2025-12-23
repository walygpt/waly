"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, MapPin, Clock, DollarSign } from "lucide-react"
import { collection, query, where, getDocs, doc, updateDoc, arrayContainsAny } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { ServiceRequest } from "@/lib/types"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function AvailableJobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState<string | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    loadJobs()
  }, [])

  const loadJobs = async () => {
    if (!user || user.role !== "provider") return

    try {
      // The user object from useAuth is of type User, but we need the Provider type for serviceCategories
      // We'll fetch the full provider data to ensure we have the categories
      const providerDoc = await getDoc(doc(db, "users", user.id))
      if (!providerDoc.exists()) {
        console.error("Provider document not found.")
        setLoading(false)
        return
      }
      const providerData = providerDoc.data() as Provider

      if (!providerData.serviceCategories || providerData.serviceCategories.length === 0) {
        console.log("Provider has no service categories set. Showing no jobs.")
        setLoading(false)
        return
      }

      // Query for pending requests that match ANY of the provider's service categories
      const q = query(
        collection(db, "serviceRequests"),
        where("status", "==", "pending"),
        arrayContainsAny("serviceType", providerData.serviceCategories),
      )
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as ServiceRequest)
      setJobs(data)
    } catch (error) {
      console.error("[v0] Error loading jobs:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAcceptJob = async (jobId: string) => {
    if (!user) return

    setAccepting(jobId)
    setError("")

    try {
      await updateDoc(doc(db, "serviceRequests", jobId), {
        providerId: user.id,
        status: "accepted",
        updatedAt: new Date(),
      })

      // Remove from available jobs
      setJobs(jobs.filter((job) => job.id !== jobId))
    } catch (error) {
      console.error("[v0] Error accepting job:", error)
      setError("Failed to accept job. Please try again.")
    } finally {
      setAccepting(null)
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
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {jobs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-center text-muted-foreground">No available jobs at the moment</p>
            <p className="mt-2 text-center text-sm text-muted-foreground">Check back soon for new requests</p>
          </CardContent>
        </Card>
      ) : (
        jobs.map((job) => (
          <Card key={job.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="capitalize">{job.serviceType.replace("_", " ")}</CardTitle>
                    {job.aiAnalysis && (
                      <Badge variant={job.aiAnalysis.difficulty === "easy" ? "secondary" : "default"}>
                        {job.aiAnalysis.difficulty}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {job.location.address}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-500">{job.pricing.providerEarnings} EGP</div>
                  <div className="text-sm text-muted-foreground">Your earnings</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm font-medium">Problem Description</div>
                <p className="mt-1 text-sm text-muted-foreground">{job.description}</p>
              </div>

              {job.aiAnalysis && (
                <div className="grid gap-3 rounded-lg border border-border/40 bg-muted/30 p-3 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="text-xs text-muted-foreground">Estimated Time</div>
                      <div className="text-sm font-medium">{job.aiAnalysis.estimatedTime}h</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="text-xs text-muted-foreground">Customer Pays</div>
                      <div className="text-sm font-medium">{job.pricing.totalPrice} EGP</div>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={() => handleAcceptJob(job.id)}
                disabled={accepting === job.id}
                className="w-full"
                size="lg"
              >
                {accepting === job.id ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Accepting...
                  </>
                ) : (
                  "Accept Job"
                )}
              </Button>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )
}
