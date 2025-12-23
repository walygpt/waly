"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Sparkles, MapPin } from "lucide-react"
import { analyzeServiceRequest } from "@/lib/gemini"\nimport { useToast } from "@/components/ui/use-toast"\nimport { useLanguage } from "@/lib/language-context"
import { calculatePricing } from "@/lib/pricing"
import { useAuth } from "@/lib/auth-context"
import { collection, addDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { ServiceRequest } from "@/lib/types"
import { PaymentModal } from "./payment-modal"

export function ServiceRequestForm() {
  const { toast } = useToast()
  const { t } = useLanguage()
  const { user } = useAuth()
  const router = useRouter()
  const [description, setDescription] = useState("")
  const [address, setAddress] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [pricing, setPricing] = useState<any>(null)
  const [error, setError] = useState("")
  const [showPayment, setShowPayment] = useState(false)
  const [requestId, setRequestId] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!description.trim()) {
      setError("Please describe your problem")
      return
    }

    setError("")
    setAnalyzing(true)

    try {
      const result = await analyzeServiceRequest(description)
      setAnalysis(result)

      const pricingResult = calculatePricing({
        serviceType: result.serviceType,
        difficulty: result.difficulty,
        estimatedTime: result.estimatedTime,
      })
      setPricing(pricingResult)
    } catch (err: any) {
      console.error("[v0] AI Analysis Error:", err)
      setError(t("errors.ai_analysis_error"))
      toast({
        title: t("errors.ai_analysis_error"),
        description: "The AI failed to analyze your request. Please try to be more descriptive or try again later.",
        variant: "destructive",
      })
      // Fallback UI: Reset analysis and pricing to null to prevent proceeding silently
      setAnalysis(null)
      setPricing(null)
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSubmit = async () => {
    if (!address.trim()) {
      setError("Please enter your address")
      return
    }

    if (!user) {
      setError("You must be logged in")
      return
    }

    setSubmitting(true)
    setError("")

    try {
      const requestData: Omit<ServiceRequest, "id"> = {
        customerId: user.id,
        serviceType: analysis.serviceType,
        description,
        aiAnalysis: analysis,
        pricing,
        status: "pending",
        paymentStatus: "pending",
        location: {
          address,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const docRef = await addDoc(collection(db, "serviceRequests"), requestData)
      setRequestId(docRef.id)
      setShowPayment(true)
    } catch (err) {
      console.error("[v0] Error creating request:", err)
      setError("Failed to create request. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Describe your problem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">What do you need help with?</Label>
              <Textarea
                id="description"
                placeholder="e.g., My kitchen sink is leaking and water is dripping onto the floor..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                disabled={analyzing || submitting}
              />
            </div>

            <Button onClick={handleAnalyze} disabled={analyzing || !description.trim()} className="w-full">
              {analyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("request.analyzing")}
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Analyze Request
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {analysis && pricing && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Analysis Results</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <div className="text-sm text-muted-foreground">Service Type</div>
                    <div className="text-lg font-semibold capitalize">{analysis.serviceType.replace("_", " ")}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Difficulty</div>
                    <div className="text-lg font-semibold capitalize">{analysis.difficulty}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Estimated Time</div>
                    <div className="text-lg font-semibold">{analysis.estimatedTime}h</div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground">Assessment</div>
                  <p className="mt-1 text-sm">{analysis.breakdown}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pricing Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Base Price</span>
                  <span>{pricing.basePrice} EGP</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Difficulty Multiplier</span>
                  <span>×{pricing.difficultyMultiplier}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-lg font-semibold">
                  <span>Total Price</span>
                  <span>{pricing.totalPrice} EGP</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Location</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="address">Service Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="address"
                      type="text"
                      placeholder="123 Street Name, City, Area"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="pl-10"
                      disabled={submitting}
                    />
                  </div>
                </div>

                <Button onClick={handleSubmit} disabled={submitting || !address.trim()} className="w-full" size="lg">
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("general.loading")}
                    </>
                  ) : (
                    `${t("common.confirm")} ${t("common.pay")} (${pricing.totalPrice} EGP)`
                  )}
                </Button>
            {analysis && pricing && (
              <Button variant="outline" onClick={() => { setAnalysis(null); setPricing(null); setError("") }} className="w-full">
                {t("common.cancel")} Analysis
              </Button>
            )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {requestId && user && (
        <PaymentModal
          open={showPayment}
          onClose={() => setShowPayment(false)}
          amount={pricing.totalPrice}
          requestId={requestId}
          customerId={user.id}
        />
      )}
    </>
  )
}
