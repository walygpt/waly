'''"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Loader2, CreditCard, CheckCircle } from "lucide-react"
import { loadStripe } from "@stripe/stripe-js"
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/components/ui/use-toast"
import { useLanguage } from "@/lib/language-context"

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface PaymentModalProps {
  open: boolean
  onClose: () => void
  amount: number
  requestId: string
  customerId: string
}

function CheckoutForm({ amount, requestId, onSuccess }: { amount: number; requestId: string; onSuccess: () => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [error, setError] = useState("")
  const { toast } = useToast()
  const { t } = useLanguage()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements || paymentStatus === "processing" || paymentStatus === "success") {
      return
    }

    setPaymentStatus("processing")
    setError("")

    try {
      const { error: submitError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/customer/dashboard`,
        },
        redirect: "if_required",
      })

      if (submitError) {
        setError(submitError.message || t("errors.payment_failed"))
        setPaymentStatus("error")
        toast({
          title: t("errors.payment_failed"),
          description: submitError.message || "Please try a different payment method.",
          variant: "destructive",
        })
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        setPaymentStatus("success")
        toast({
          title: t("success.payment_complete"),
          description: "Your service request is now confirmed.",
          variant: "default",
        })
        onSuccess()
      } else {
        setError(t("errors.payment_failed"))
        setPaymentStatus("error")
        toast({
          title: t("errors.payment_failed"),
          description: "Payment is still processing or requires action.",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      setError(err.message || t("errors.payment_failed"))
      setPaymentStatus("error")
      toast({
        title: t("errors.payment_failed"),
        description: err.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    } finally {
      if (paymentStatus === "error") {
        setPaymentStatus("idle")
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-lg border border-border/40 bg-muted/30 p-4">
        <div className="mb-2 text-sm text-muted-foreground">Amount to Pay</div>
        <div className="text-2xl font-bold">{amount} EGP</div>
      </div>

      <PaymentElement />

      <Button type="submit" disabled={!stripe || paymentStatus === "processing" || paymentStatus === "success"} className="w-full" size="lg">
        {paymentStatus === "processing" ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t("general.loading")}
          </>
        ) : paymentStatus === "success" ? (
          <>
            <CheckCircle className="mr-2 h-4 w-4" />
            {t("success.payment_complete")}
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            Pay {amount} EGP
          </>
        )}
      </Button>
    </form>
  )
}

export function PaymentModal({ open, onClose, amount, requestId, customerId }: PaymentModalProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const initializePayment = async () => {
    setLoading(true)

    try {
      const response = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          requestId,
          customerId,
        }),
      })

      const data = await response.json()
      setClientSecret(data.clientSecret)
    } catch (error) {
      console.error("[v0] Error initializing payment:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSuccess = () => {
    setTimeout(() => {
      onClose()
      // Optionally, you can trigger a state refresh in the parent component instead of a full reload
      window.location.reload()
    }, 1500) // Give user time to see the success message
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose()
        else if (!clientSecret) initializePayment()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
        </DialogHeader>

        {loading || !clientSecret ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm amount={amount} requestId={requestId} onSuccess={handleSuccess} />
          </Elements>
        )}
      </DialogContent>
    </Dialog>
  )
}
'''
