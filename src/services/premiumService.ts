/**
 * Premium Service
 *
 * Manages premium user state via Supabase backend verification.
 * All payment checks go through the server — no localStorage.
 */

import { FUNCTIONS_URL, supabaseHeaders } from "./supabaseClient";

/**
 * Check if the user has premium access by querying the backend.
 * Calls GET /check-access?email=...
 */
export async function checkPremiumStatus(email?: string | null): Promise<boolean> {
    if (!email || !FUNCTIONS_URL) return false;

    try {
        const res = await fetch(
            `${FUNCTIONS_URL}/check-access?email=${encodeURIComponent(email.toLowerCase().trim())}`,
            { method: "GET", headers: supabaseHeaders }
        );

        if (!res.ok) {
            console.error("check-access failed:", res.status);
            return false;
        }

        const data = await res.json();
        return data.paid === true;
    } catch (err) {
        console.error("Error checking premium status:", err);
        return false;
    }
}

/**
 * Verify a PayPal payment and record it in the backend.
 * Calls POST /verify-payment
 */
export async function verifyPayment(
    email: string,
    paymentId: string
): Promise<{ success: boolean; error?: string }> {
    if (!FUNCTIONS_URL) {
        return { success: false, error: "Backend not configured" };
    }

    try {
        const res = await fetch(`${FUNCTIONS_URL}/verify-payment`, {
            method: "POST",
            headers: supabaseHeaders,
            body: JSON.stringify({
                email: email.toLowerCase().trim(),
                payment_id: paymentId,
                provider: "paypal",
            }),
        });

        const data = await res.json();
        return data;
    } catch (err) {
        console.error("Error verifying payment:", err);
        return { success: false, error: "Network error during payment verification" };
    }
}

/**
 * Synchronous fast check — always returns false.
 * Kept for backward compatibility but no longer uses localStorage.
 * Callers should use the async checkPremiumStatus() instead.
 */
export function checkLocalPremiumFast(): boolean {
    return false;
}
