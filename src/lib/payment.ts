import { supabase } from "./supabase"

export async function storePayment(email: string, paymentId: string, provider: string) {
  const { data, error } = await supabase
    .from("payments")
    .insert([
      {
        email: email,
        payment_id: paymentId,
        provider: provider,
        status: "completed"
      }
    ])

  if (error) {
    console.error("Payment store error:", error)
  }

  return data
}

export async function checkPayment(email: string) {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("email", email)

  if (error) {
    console.error(error)
    return false
  }

  return data.length > 0
}
