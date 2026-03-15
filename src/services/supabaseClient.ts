/**
 * Supabase Client
 *
 * Initializes and exports the Supabase JS client for use in
 * premium verification and payment recording services.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.warn("Supabase credentials not configured. Payment verification will not work.");
}

/**
 * Base URL for invoking Supabase Edge Functions.
 * Format: https://<project-ref>.supabase.co/functions/v1
 */
export const FUNCTIONS_URL = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1` : "";

/**
 * Headers required for Supabase Edge Function calls.
 */
export const supabaseHeaders = {
    "Content-Type": "application/json",
    apikey: SUPABASE_ANON_KEY || "",
    Authorization: `Bearer ${SUPABASE_ANON_KEY || ""}`,
};
