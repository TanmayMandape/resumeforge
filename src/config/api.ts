/**
 * API Configuration
 * 
 * Replaced Firebase Cloud Functions with standalone Python FastAPI backend on Render.
 */

// Production Render Backend URL
export const API_URL = "https://ats-creator-backend.onrender.com/process-resume";

// Production Vercel URL (Keep as option if needed, but default back to Render)
export const GENERATE_RESUME_ENDPOINT = API_URL;

export const IS_DEVELOPMENT = import.meta.env.DEV;

export const REQUEST_TIMEOUT = 60000; // 60 seconds

export default {
    API_URL,
    GENERATE_RESUME_ENDPOINT,
    IS_DEVELOPMENT,
    REQUEST_TIMEOUT
};
