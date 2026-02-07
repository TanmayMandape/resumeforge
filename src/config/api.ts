/**
 * API Configuration
 * 
 * Replaced Firebase Cloud Functions with standalone Python FastAPI backend on Render.
 */

// Production Firebase Function URL (Same-Origin)
export const GENERATE_RESUME_ENDPOINT = "/processResume";

export const IS_DEVELOPMENT = import.meta.env.DEV;

export const REQUEST_TIMEOUT = 60000; // 60 seconds

export default {
    GENERATE_RESUME_ENDPOINT,
    IS_DEVELOPMENT,
    REQUEST_TIMEOUT
};
