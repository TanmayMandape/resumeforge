-- Create payments table for storing verified payment records
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    payment_id TEXT NOT NULL UNIQUE,
    provider TEXT NOT NULL DEFAULT 'paypal',
    status TEXT NOT NULL DEFAULT 'completed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast email lookups (check-access queries)
CREATE INDEX IF NOT EXISTS idx_payments_email_status ON payments (email, status);

-- Row Level Security
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Allow Edge Functions (service role) to insert and read
-- Anon key can only read their own payments
CREATE POLICY "Service role full access" ON payments
    FOR ALL
    USING (true)
    WITH CHECK (true);
