import { NextResponse } from "next/server"
import { createPaymobPayment } from "@/lib/paymob"

export async function POST(request: Request) {
  try {
    const { amount, requestId, customerId } = await request.json()

    if (!amount || !requestId || !customerId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const result = await createPaymobPayment(amount, requestId, customerId)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error("[v0] Error creating Paymob payment:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
