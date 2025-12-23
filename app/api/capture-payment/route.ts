import { NextResponse } from "next/server"
import stripe from "@/lib/stripe"
import { doc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function POST(request: Request) {
  try {
    const { paymentIntentId, requestId } = await request.json()

    if (!paymentIntentId || !requestId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Capture the payment (release funds from escrow)
    const paymentIntent = await stripe.paymentIntents.capture(paymentIntentId)

    // Update request payment status
    await updateDoc(doc(db, "serviceRequests", requestId), {
      paymentStatus: "completed",
      updatedAt: new Date(),
    })

    return NextResponse.json({ success: true, paymentIntent })
  } catch (error: any) {
    console.error("[v0] Error capturing payment:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
