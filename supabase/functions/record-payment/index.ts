import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/**
 * Manually record a payment (admin/reconciliation use).
 *
 * POST /record-payment
 * Body: { email: string, payment_id: string, provider: string, status: string }
 */
serve(async (req: Request) => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { email, payment_id, provider, status } = await req.json();

        if (!email || !payment_id || !provider || !status) {
            return new Response(
                JSON.stringify({ success: false, error: "Missing required fields: email, payment_id, provider, status" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { error: insertError } = await supabase.from("payments").upsert(
            {
                email: email.toLowerCase().trim(),
                payment_id,
                provider,
                status,
            },
            { onConflict: "payment_id" }
        );

        if (insertError) {
            console.error("Failed to record payment:", insertError);
            return new Response(
                JSON.stringify({ success: false, error: "Failed to record payment" }),
                { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        return new Response(
            JSON.stringify({ success: true, message: "Payment recorded successfully" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    } catch (err) {
        console.error("Unexpected error in record-payment:", err);
        return new Response(
            JSON.stringify({ success: false, error: "Internal server error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
