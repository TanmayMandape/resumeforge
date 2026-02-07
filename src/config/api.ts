/**
 * API Configuration
 * 
 * Replaced Firebase Cloud Functions with standalone Python FastAPI backend on Render.
 */

// Production Render Backend URL
// Replace with your actual Render deployment URL if different
export const API_URL = "https://ats-creator-backend.onrender.com/process-resume";

// Fallback for local development if needed
export const LOCAL_API_URL = "http://localhost:8000/process-resume";

export const IS_DEVELOPMENT = import.meta.env.DEV;

export const GENERATE_RESUME_ENDPOINT = IS_DEVELOPMENT ? LOCAL_API_URL : API_URL;

export const REQUEST_TIMEOUT = 60000; // 60 seconds (Render free tier may need more time to spin up)

export default {
    API_URL,
    GENERATE_RESUME_ENDPOINT,
    IS_DEVELOPMENT,
    REQUEST_TIMEOUT
};
