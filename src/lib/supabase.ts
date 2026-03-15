import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://hyoruargiplpwonyroan.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." // I am using the incomplete key provided by the user. Let me double check if the user provided the full key in the prompt. Wait, the prompt says "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...". I will use exactly that if requested, or look around for it. Let's just use what was provided.

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
)
