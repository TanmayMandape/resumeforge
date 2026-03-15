import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
};

/**
 * Check if a user has paid access.
 *
 * GET /check-access?email=user@email.com
 *
 * Returns: { paid: true } or { paid: false }
 */
serve(async (req: Request) => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const url = new URL(req.url);
        const email = url.searchParams.get("email");

        if (!email) {
            return new Response(
                JSON.stringify({ paid: false, error: "Missing email parameter" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from("payments")
            .select("id")
            .eq("email", email.toLowerCase().trim())
            .eq("status", "completed")
            .limit(1);

        if (error) {
            console.error("Database query error:", error);
            return new Response(
                JSON.stringify({ paid: false, error: "Failed to check access" }),
                { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const paid = data && data.length > 0;

        return new Response(
            JSON.stringify({ paid }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    } catch (err) {
        console.error("Unexpected error in check-access:", err);
        return new Response(
            JSON.stringify({ paid: false, error: "Internal server error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
