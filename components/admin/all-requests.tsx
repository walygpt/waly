"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { collection, getDocs, doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { ServiceRequest, User } from "@/lib/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function AllRequests() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [users, setUsers] = useState<Record<string, User>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const snapshot = await getDocs(collection(db, "serviceRequests"))
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as ServiceRequest)
      setRequests(data)

      // Load user info
      const userIds = [...new Set([...data.map((r) => r.customerId), ...data.map((r) => r.providerId).filter(Boolean)])]
      const userData: Record<string, User> = {}

      for (const userId of userIds) {
        if (userId) {
          const userDoc = await getDoc(doc(db, "users", userId))
          if (userDoc.exists()) {
            userData[userId] = { id: userId, ...userDoc.data() } as User
          }
        }
      }

      setUsers(userData)
    } catch (error) {
      console.error("[v0] Error loading requests:", error)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "default"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Service Requests</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Fee</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium capitalize">{request.serviceType.replace("_", " ")}</TableCell>
                  <TableCell>{users[request.customerId]?.name || "Unknown"}</TableCell>
                  <TableCell>{request.providerId ? users[request.providerId]?.name || "Unknown" : "-"}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(request.status)} className="capitalize">
                      {request.status.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>{request.pricing.totalPrice} EGP</TableCell>
                  <TableCell className="font-semibold text-green-500">{request.pricing.platformFee} EGP</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
