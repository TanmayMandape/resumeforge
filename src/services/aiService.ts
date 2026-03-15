/**
 * AI Service — Groq-powered resume bullet optimizer
 * 
 * Uses Llama 3 8B via Groq API to rewrite resume bullets
 * with stronger action verbs and measurable impact.
 */

const GROQ_API = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Rewrites a single bullet point using the Groq API.
 * Returns the original bullet if the API call fails.
 */
export async function rewriteBullet(bullet: string): Promise<string> {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
        console.error("Groq API key missing in environment variables.");
        return bullet;
    }

    try {
        const response = await fetch(GROQ_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "system",
                        content: `
You are an expert ATS resume writer.

Rewrite the user's text into 2–3 strong professional resume bullet points.

Rules:
- Provide 2 or 3 bullet suggestions.
- Each bullet must start with a strong action verb.
- Use professional wording and clear description.
- Include measurable impact when possible.
- Each bullet should be between 15–25 words.
- Do NOT provide explanations.
- Only return bullet suggestions.
`
                    },
                    {
                        role: "user",
                        content: `Improve this resume bullet professionally and generate strong resume-ready bullet points:\n${bullet}`
                    }
                ],
                temperature: 0.6,
                max_tokens: 120
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Groq API error:", errorText);
            return bullet;
        }

        const data = await response.json();

        return data.choices?.[0]?.message?.content
            ?.replace(/["']/g, "")
            .trim() || bullet;

    } catch (error) {
        console.error("AI rewrite failed:", error);
        return bullet;
    }
}

/**
 * Rewrites all bullet points in a newline-separated string.
 * Each line is treated as a separate bullet and rewritten independently.
 * Returns the full rewritten string (newline-separated).
 */
export async function rewriteBullets(text: string): Promise<string> {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return text;

    const results = await Promise.all(lines.map(line => rewriteBullet(line)));

    return results.join("\n");
}
