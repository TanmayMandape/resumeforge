/**
 * API Configuration
 * 
 * Replaced Firebase Cloud Functions with standalone Python FastAPI backend on Render.
 */

// Production Cloudflare Worker URL
export const GENERATE_RESUME_ENDPOINT = "https://resume-builder-api.tanmay-mandape.workers.dev";

export const IS_DEVELOPMENT = import.meta.env.DEV;

export const REQUEST_TIMEOUT = 60000; // 60 seconds

export default {
    GENERATE_RESUME_ENDPOINT,
    IS_DEVELOPMENT,
    REQUEST_TIMEOUT
};
