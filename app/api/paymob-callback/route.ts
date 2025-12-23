import { NextResponse } from "next/server"
import { doc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"

export async function POST(request: Request) {
  try {
    const data = await request.json()

    // Paymob sends callback data
    const { obj } = data

    if (obj.success === true) {
      const requestId = obj.order.merchant_order_id

      // Update payment status
      await updateDoc(doc(db, "serviceRequests", requestId), {
        paymentStatus: "held",
        updatedAt: new Date(),
      })

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false }, { status: 400 })
  } catch (error) {
    console.error("[v0] Paymob callback error:", error)
    return NextResponse.json({ error: "Callback processing failed" }, { status: 500 })
  }
}
