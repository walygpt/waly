interface PaymobAuthResponse {
  token: string
}

interface PaymobOrderResponse {
  id: number
  token: string
}

interface PaymobPaymentKeyResponse {
  token: string
}

export async function createPaymobPayment(amount: number, requestId: string, customerId: string) {
  try {
    // Step 1: Authentication
    const authResponse = await fetch("https://accept.paymob.com/api/auth/tokens", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: process.env.PAYMOB_API_KEY,
      }),
    })

    const authData: PaymobAuthResponse = await authResponse.json()
    const authToken = authData.token

    // Step 2: Create Order
    const orderResponse = await fetch("https://accept.paymob.com/api/ecommerce/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_token: authToken,
        delivery_needed: "false",
        amount_cents: amount * 100, // Convert to cents
        currency: "EGP",
        merchant_order_id: requestId,
        items: [],
      }),
    })

    const orderData: PaymobOrderResponse = await orderResponse.json()

    // Step 3: Generate Payment Key
    const paymentKeyResponse = await fetch("https://accept.paymob.com/api/acceptance/payment_keys", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_token: authToken,
        amount_cents: amount * 100,
        expiration: 3600,
        order_id: orderData.id,
        billing_data: {
          apartment: "NA",
          email: "customer@waly.app",
          floor: "NA",
          first_name: "Customer",
          street: "NA",
          building: "NA",
          phone_number: "NA",
          shipping_method: "NA",
          postal_code: "NA",
          city: "NA",
          country: "NA",
          last_name: "NA",
          state: "NA",
        },
        currency: "EGP",
        integration_id: process.env.PAYMOB_INTEGRATION_ID,
      }),
    })

    const paymentKeyData: PaymobPaymentKeyResponse = await paymentKeyResponse.json()

    return {
      paymentToken: paymentKeyData.token,
      orderId: orderData.id,
    }
  } catch (error) {
    console.error("[v0] Paymob error:", error)
    throw error
  }
}
