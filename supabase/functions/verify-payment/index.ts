import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/**
 * Verify a PayPal payment and record it in the database.
 *
 * POST /verify-payment
 * Body: { email: string, payment_id: string, provider: "paypal" }
 *
 * 1. Verifies the payment with PayPal Orders API
 * 2. If COMPLETED, inserts a record into the payments table
 * 3. Returns { success: true } or an error
 */
serve(async (req: Request) => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { email, payment_id, provider } = await req.json();

        // Validate required fields
        if (!email || !payment_id) {
            return new Response(
                JSON.stringify({ success: false, error: "Missing email or payment_id" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        if (provider !== "paypal") {
            return new Response(
                JSON.stringify({ success: false, error: "Unsupported provider. Only 'paypal' is supported." }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // ---- Step 1: Verify payment with PayPal ----
        const paypalClientId = Deno.env.get("PAYPAL_CLIENT_ID");
        const paypalClientSecret = Deno.env.get("PAYPAL_CLIENT_SECRET");
        const paypalBaseUrl = Deno.env.get("PAYPAL_BASE_URL") || "https://api-m.sandbox.paypal.com";

        if (!paypalClientId || !paypalClientSecret) {
            console.error("PayPal credentials not configured");
            return new Response(
                JSON.stringify({ success: false, error: "Payment verification service not configured" }),
                { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Get PayPal access token
        const tokenResponse = await fetch(`${paypalBaseUrl}/v1/oauth2/token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization: `Basic ${btoa(`${paypalClientId}:${paypalClientSecret}`)}`,
            },
            body: "grant_type=client_credentials",
        });

        if (!tokenResponse.ok) {
            console.error("Failed to get PayPal access token:", await tokenResponse.text());
            return new Response(
                JSON.stringify({ success: false, error: "Failed to authenticate with payment provider" }),
                { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const { access_token } = await tokenResponse.json();

        // Verify the order/payment
        const orderResponse = await fetch(`${paypalBaseUrl}/v2/checkout/orders/${payment_id}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${access_token}`,
            },
        });

        if (!orderResponse.ok) {
            console.error("Failed to verify PayPal order:", await orderResponse.text());
            return new Response(
                JSON.stringify({ success: false, error: "Payment not found or verification failed" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const orderData = await orderResponse.json();

        if (orderData.status !== "COMPLETED") {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: `Payment not completed. Current status: ${orderData.status}`,
                }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // ---- Step 2: Record payment in database ----
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { error: insertError } = await supabase.from("payments").upsert(
            {
                email: email.toLowerCase().trim(),
                payment_id,
                provider: "paypal",
                status: "completed",
            },
            { onConflict: "payment_id" }
        );

        if (insertError) {
            console.error("Failed to record payment:", insertError);
            return new Response(
                JSON.stringify({ success: false, error: "Payment verified but failed to record. Please contact support." }),
                { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // ---- Step 3: Return success ----
        return new Response(
            JSON.stringify({ success: true, message: "Payment verified and recorded" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    } catch (err) {
        console.error("Unexpected error in verify-payment:", err);
        return new Response(
            JSON.stringify({ success: false, error: "Internal server error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
