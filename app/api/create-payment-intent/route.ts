import { NextResponse } from "next/server"
import stripe from "@/lib/stripe"

export async function POST(request: Request) {
  try {
    const { amount, requestId, customerId } = await request.json()

    if (!amount || !requestId || !customerId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Create a PaymentIntent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: "egp",
      metadata: {
        requestId,
        customerId,
      },
      // Funds will be held until manual capture
      capture_method: "manual",
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (error: any) {
    console.error("[v0] Error creating payment intent:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
